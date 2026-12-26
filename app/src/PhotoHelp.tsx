// "Show Mavis a photo": take or choose a photo of a confusing screen (the TV,
// a computer, an error message), say or type what it shows, and get a guide.
// With the online helper Mavis reads the photo itself; without it the words
// find a built-in guide, and the photo can be sent to the family helper.

import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { getHelp, ONLINE_HELP_AVAILABLE } from "./api";
import type { Settings } from "./types";
import type { useVoice } from "./useVoice";
import type { Guide } from "./types";
import { BigButton, Card, colors, T, useScale } from "./ui";

type Picked = { uri: string; base64: string };

async function shrink(uri: string): Promise<Picked> {
  // Phone photos are huge: make it about 1280 pixels wide so it sends quickly.
  const ctx = ImageManipulator.manipulate(uri).resize({ width: 1280 });
  const ref = await ctx.renderAsync();
  const saved = await ref.saveAsync({
    compress: 0.6,
    base64: true,
    format: SaveFormat.JPEG,
  });
  return { uri: saved.uri, base64: saved.base64 ?? "" };
}

export function PhotoHelp({
  onHome,
  onGuide,
  voice,
  settings,
}: {
  onHome: () => void;
  onGuide: (g: Guide, offline: boolean) => void;
  voice: ReturnType<typeof useVoice>;
  settings: Settings;
}) {
  const scale = useScale();
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Before the phone's own camera question, say what's coming and what to tap.
  const [cameraHeadsUp, setCameraHeadsUp] = useState(false);
  const helper = settings.helperName.trim() || "your helper";

  useEffect(() => {
    if (!voice.listening && voice.transcript) setNote(voice.transcript);
  }, [voice.listening, voice.transcript]);

  const pick = async (from: "camera" | "library") => {
    setError(null);
    try {
      if (from === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setError(
            Platform.OS === "android"
              ? "Mavis can't use the camera yet. You can choose a photo you've already taken instead. Or, to allow the camera: press and hold the Ask Mavis icon, “App info”, “Permissions”, “Camera”, then “Allow only while using the app”."
              : "Mavis can't use the camera yet. You can choose a photo you've already taken instead, or allow the camera in your phone's Settings.",
          );
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        quality: 0.8,
      };
      const res =
        from === "camera"
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (res.canceled || !res.assets?.[0]) return;
      setPhoto(await shrink(res.assets[0].uri));
    } catch {
      setError("Sorry, that photo didn't work. Please try again.");
    }
  };

  const send = async () => {
    if (!photo) return;
    const words = note.trim();
    if (!ONLINE_HELP_AVAILABLE && !words) {
      setError(
        "Tell me what the screen says, or what's wrong, in a few words. For example: “No signal” or “the TV is blue”.",
      );
      return;
    }
    setBusy(true);
    setError(null);
    const result = await getHelp(
      words ||
        "Here is a photo of my screen. What does it mean, and what should I do?",
      ONLINE_HELP_AVAILABLE
        ? { mediaType: "image/jpeg", data: photo.base64 }
        : undefined,
    );
    setBusy(false);
    if (result && (result.source === "online" || words))
      onGuide(result.guide, result.source === "offline");
    else
      setError(
        "I couldn't look at the photo just now. Tell me what the screen says in a few words, and I'll find the right steps.",
      );
  };

  const shareWithHelper = async () => {
    if (!photo) return;
    setError(null);
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error("no sharing");
      await Sharing.shareAsync(photo.uri, {
        mimeType: "image/jpeg",
        dialogTitle: `Send this photo to ${helper}`,
      });
    } catch {
      setError("Sorry, this phone can't send the photo from here.");
    }
  };

  if (busy) {
    return (
      <View
        style={[
          styles.scroll,
          { flex: 1, justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <T size={28} bold center style={{ marginTop: 20 }}>
          {ONLINE_HELP_AVAILABLE ? "Looking at your photo…" : "Finding the steps…"}
        </T>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        accessibilityRole="button"
        onPress={onHome}
        style={styles.link}
      >
        <T size={18} color={colors.primary} bold>
          ✕ Start over
        </T>
      </Pressable>
      <T size={32} bold>
        Show me a photo
      </T>
      <T size={22} color={colors.muted} style={{ marginVertical: 8 }}>
        Take a photo of the screen that's confusing you, like the TV or a
        computer. Then tell me what it says, and I'll show you what to do.
      </T>

      {photo ? (
        <>
          <Image
            source={{ uri: photo.uri }}
            style={styles.preview}
            resizeMode="contain"
            accessibilityLabel="Your photo"
          />
          <T size={22} bold style={{ marginTop: 8 }}>
            {ONLINE_HELP_AVAILABLE
              ? "Anything to add? (you can skip this)"
              : "What does the screen say, or what's wrong?"}
          </T>
          <BigButton
            label={
              voice.listening ? "Listening… tap when you've finished" : "Say it"
            }
            icon={voice.listening ? "⏹" : "🎤"}
            variant={voice.listening ? "danger" : "primary"}
            onPress={voice.listening ? voice.stop : voice.start}
          />
          {!!voice.error && <T size={20}>{voice.error}</T>}
          <TextInput
            value={voice.listening ? voice.transcript : note}
            onChangeText={setNote}
            placeholder="For example: No signal, or the TV is blue"
            placeholderTextColor="#777"
            multiline
            style={[styles.input, { fontSize: 22 * scale }]}
            accessibilityLabel="What the screen says"
          />
          <BigButton
            label="Help me with this"
            icon="✅"
            variant="success"
            onPress={send}
          />
          <BigButton
            label={`Send this photo to ${helper}`}
            icon="📤"
            variant="secondary"
            onPress={shareWithHelper}
          />
          <BigButton
            label="Take a different photo"
            variant="secondary"
            onPress={() => {
              setPhoto(null);
              setNote("");
              voice.setTranscript("");
            }}
          />
        </>
      ) : cameraHeadsUp ? (
        <>
          <Card style={{ backgroundColor: colors.hintBg }}>
            <T size={24}>
              Your phone may ask if Ask Mavis can use the camera. That's fine:
              touch “While using the app” or “Allow”.
            </T>
          </Card>
          <BigButton
            label="OK, open the camera"
            icon="📷"
            onPress={() => {
              setCameraHeadsUp(false);
              pick("camera");
            }}
          />
          <BigButton
            label="Go back"
            variant="secondary"
            onPress={() => setCameraHeadsUp(false)}
          />
        </>
      ) : (
        <>
          <BigButton
            label="Take a photo"
            icon="📷"
            onPress={async () => {
              const p = await ImagePicker.getCameraPermissionsAsync();
              if (p.granted) pick("camera");
              else setCameraHeadsUp(true);
            }}
          />
          <BigButton
            label="Choose a photo I've already taken"
            icon="🖼️"
            variant="secondary"
            onPress={() => pick("library")}
          />
        </>
      )}

      {!!error && (
        <Card
          style={{
            backgroundColor: colors.dangerBg,
            borderColor: colors.danger,
          }}
        >
          <T size={21}>{error}</T>
        </Card>
      )}
      <Card style={{ marginTop: 12 }}>
        <T size={19} color={colors.muted}>
          Don't photograph bank cards, passwords or letters with personal
          details.
        </T>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 48 },
  link: { paddingVertical: 12, alignSelf: "flex-start" },
  preview: {
    width: "100%",
    height: 300,
    borderRadius: 16,
    backgroundColor: "#00000010",
    marginVertical: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    minHeight: 90,
    marginVertical: 8,
    color: colors.text,
    textAlignVertical: "top",
  },
});
