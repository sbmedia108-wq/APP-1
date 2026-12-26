import { createContext, useContext, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from "react-native";

// High contrast, big, warm. Designed for older eyes and less steady hands.
// The Ask Mavis palette (docs/plan-to-feb.md, section 5). Same colours as the
// website, social posts, videos and Play Store. All text colours pass WCAG AA on Cream.
export const colors = {
  bg: "#FFF8EC", // Cream
  card: "#FFFFFF", // White
  text: "#102A56", // Ink
  muted: "#4A5A78", // Slate
  primary: "#1F5FBF", // Mavis Blue
  primaryText: "#FFFFFF",
  success: "#0B7A3E", // Go Green
  danger: "#C8102E", // Alert Red
  dangerBg: "#FDECEA",
  listening: "#C8102E", // Alert Red
  border: "#E5DCCB",
  hintBg: "#EAF2FF", // Mist
  highlight: "#FFC72C", // Sunshine: never for text
};

export const ScaleContext = createContext(1.2);
export const useScale = () => useContext(ScaleContext);

export function T({
  children,
  size = 22,
  bold,
  color = colors.text,
  center,
  style,
  maxScale,
}: {
  children: ReactNode;
  size?: number;
  /** Caps the "text size" setting for this text, so a heading never pushes the main button off a small screen. */
  maxScale?: number;
  bold?: boolean;
  color?: string;
  center?: boolean;
  style?: TextStyle;
}) {
  const scale = Math.min(useScale(), maxScale ?? 99);
  return (
    <Text
      style={[
        {
          fontSize: size * scale,
          lineHeight: size * scale * 1.35,
          color,
          fontWeight: bold ? "700" : "400",
          textAlign: center ? "center" : "left",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

type Variant = "primary" | "secondary" | "success" | "danger";

export function BigButton({
  label,
  onPress,
  variant = "primary",
  icon,
  style,
  accessibilityHint,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: string;
  style?: ViewStyle;
  accessibilityHint?: string;
  disabled?: boolean;
}) {
  const bg = {
    primary: colors.primary,
    secondary: colors.card,
    success: colors.success,
    danger: colors.danger,
  }[variant];
  const fg = variant === "secondary" ? colors.text : colors.primaryText;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        variant === "secondary" && styles.secondary,
        style,
      ]}
    >
      <T size={24} bold color={fg} center>
        {icon ? `${icon}  ` : ""}
        {label}
      </T>
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 76,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 8,
  },
  secondary: {
    borderWidth: 3,
    borderColor: colors.border,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginVertical: 8,
    borderWidth: 2,
    borderColor: colors.border,
  },
});
