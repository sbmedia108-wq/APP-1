# Higgsfield ad: "The telly's gone blue"

Upload the reference photos, then paste the prompt below.

## Reference photos (in this folder)
| Photo | Use as |
|---|---|
| `ref-pauline-face.jpg` | **Character 1, the older woman.** Main face reference |
| `ref-pauline-full.jpg` | Character 1, full figure and build |
| `ref-daughter-face.jpg` | **Character 2, the daughter.** Main face reference |
| `ref-daughter-face-2.jpg` | Character 2, second angle |

If Higgsfield only takes one reference per character, use the two "face" photos.

Before publishing: Pauline is happy to be in ads; check she's fine with an AI version of her speaking, and that Sam's mum is happy to be in it at all.

## Prompt

```
A 30-second vertical (9:16) advert in five shots, set in Southern England. Realistic and warm, like a real family video, not glossy. Natural daylight, cosy British home, gentle handheld camera, shallow depth of field, true-to-life skin and wrinkles. British English speech with warm Southern English accents. No on-screen text, no subtitles, no logos, no brand names on any TV, phone or clothing.

CHARACTER 1 (use reference photos ref-pauline-face and ref-pauline-full): a woman in her late 70s with a blonde bob and a full fringe, light blue-grey eyes, a kind, slightly wry smile, wearing a soft grey cardigan over a white blouse and a thin gold necklace.

CHARACTER 2 (use reference photos ref-daughter-face and ref-daughter-face-2): her daughter, a woman in her 50s with long straight blonde hair and a full fringe, reading glasses pushed up on her head, a big warm smile, wearing a leopard-print top.

SHOT 1 (0–7 seconds): Character 1 sits in an armchair in a cosy British living room with patterned cushions and a cup of tea on a side table. The TV across the room shows a plain bright blue screen. She points the remote at it and presses a button. Nothing happens. She sighs, lowers the remote and says to herself, exasperated but good-humoured: "Oh, not again. The telly's gone blue."

SHOT 2 (7–12 seconds): Close-up of Character 1 picking up a phone from the arm of her chair. She holds it in front of her with the screen facing away from the camera, taps it once and speaks clearly into it: "The telly's gone blue." She waits and listens, curious, then nods as if being told what to do.

SHOT 3 (12–20 seconds): Character 1 holds the TV remote close and peers at the buttons, then presses one button carefully. The TV across the room changes from the blue screen to a colourful nature programme. Her face lights up, she laughs softly and says proudly: "Well, would you look at that. I did it myself."

SHOT 4 (20–26 seconds): Character 2 stands in a bright office kitchen holding a mug. Her phone buzzes on the counter. She glances at a text message (screen not readable) and her face relaxes into a relieved, happy smile. She says quietly to herself: "Go on, Mum."

SHOT 5 (26–30 seconds): Slow push-in on Character 1 back in her armchair, relaxed, sipping her tea as the nature programme plays. No dialogue.

Avoid: cartoon look, plastic or airbrushed skin, extra or distorted fingers, readable or garbled text on screens, logos, subtitles, American accents, glamour lighting, fast cuts, any drinks other than tea.
```

If it only makes one shot per go, add "Generate SHOT 1 only" (then 2, 3, 4, 5) at the end, keeping the character descriptions each time.

## Afterwards
Send the clips back and Claude adds the real app screen with Maeve reading the step after shot 2, and the Ask Mavis end card.

## Take 1 (26 Dec)
- Made with MAGI-2 for 65 credits: `higgsfield-raw-take-1.mp4`.
- Problems: in the first shot the TV is beside her and the remote isn't pointed at it, and both women had the same voice.
- Edited version: `../videos/the-tellys-gone-blue-ad.mp4`. It opens after she's lowered the remote, adds the real app screen with Maeve reading step 1, Ask Mavis captions and a logo badge, and the end card. "Go on, Mum." is re-voiced with a different Fish Audio voice ("British female", 82a3ef45…).
- For a better take 2, add to shot 1: "The TV is directly in front of her, across the room; the camera is behind her shoulder so we see her and the TV in one line. She aims the remote straight at the TV."

## Take 2 (26 Dec): made shot by shot
- `take-2/s1.mp4`: facing the TV, remote aimed at it (12.5 credits)
- `take-2/phone.mp4`: over the shoulder, green-screen phone (15 credits). `comp2.py` tracks the phone's four corners each frame and fits the real app recording onto the screen, keeping her finger on top.
- `take-2/s3.mp4`: over the shoulder, TV changes from blue to tulips (12.5)
- `take-2/s4.mp4`: close-up reaction, "I did it myself" (12.5)
- Pauline's voice kept consistent by giving MAGI-2 a voice sample from take 1.
- Final edit: `../videos/the-tellys-gone-blue-ad.mp4` (33 s).
