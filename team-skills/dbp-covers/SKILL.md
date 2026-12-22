---
name: dbp-covers
description: Make the three YouTube covers (thumbnails) of a Daily Bible Pause long-form devotional from clean film frames, with a script that reproduces the series' approved Figma looks (A story, B question, C paradox), in any language. Use whenever a story needs covers, a thumbnail test (3 covers), a cover in another language, or a check of a finished cover against the rules.
---

# Daily Bible Pause: long-form covers

Every long form gets 3 covers per language for YouTube's "Title and thumbnail" test. The three are not three layouts of one idea: they are three different promises to the viewer.

| Look           | The promise                                                                        | Words                                                                                                                                                                                  | Frame                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **A story**    | Calm and descriptive: WHAT HAPPENS. The viewer feels the moment before the lesson. | A short line from the passage that describes the event or someone's words, in everyday language: "His Name Is John", "The Baby Leaped for Joy", "Everything Is Now Ready". Title case. | Dark, warm, intimate: a close detail or soft moment (a hand, candles, a table, a face in shadow). Never a bright daylight wide. |
| **B question** | Personal and quiet: a question about the VIEWER'S life that the story answers.     | 2 lines, caps, no religious words needed: "WOULD YOU SAY YES?", "DID YOU STOP ASKING?", "EVERYONE SAYS OTHERWISE?"                                                                     | A face on the right, alive (a smile, a thought). The left side calm (a back, a wall, soft focus) for the text.                  |
| **C paradox**  | The loudest and brightest: the twist of the story in two beats.                    | Setup, then the turn: "SHE RISKED EVERYTHING… / AND SAID YES", "LEAVE THE 99… / FOR ONE?", "HE COULDN'T HEAR HER… YET WROTE / THE SAME NAME"                                           | A big, expressive face on the right, full bleed, warm and bright.                                                               |

If an A title sounds like a sermon heading ("Blessed Is She Who Believed"), pick another line.

## Making them

`scripts/make_cover.py` draws each look from a clean film frame, with the type, colours, shading, grain and light leaks measured from the approved Figma covers. It needs Python 3 with Pillow 10 or newer (`pip install pillow`); the fonts (Inter, Literata; OFL, with Cyrillic) are bundled.

```bash
python3 scripts/make_cover.py --look A --frame a.jpg --text "His Name Is John" \
  --label "Devotional | Luke 1:63" --out cover-en-A.jpg

python3 scripts/make_cover.py --look B --frame b.jpg --text "EVERYONE SAYS|OTHERWISE?" \
  --label "LUKE 1:57–66" --out cover-en-B.jpg

python3 scripts/make_cover.py --look C --frame c.jpg --text "HE COULDN'T|HEAR HER…|YET WROTE" \
  --key "THE SAME NAME" --label "LUKE 1:62–63" --out cover-en-C.jpg
```

`|` breaks a line. Output is 1600×900 JPG.

- **Labels.** A: "Devotional | Luke 1:63" (Russian «Размышление | От Луки 1:63»), the one verse the title comes from. B: the whole passage, "LUKE 1:57–66" («ЛУКИ 1:57–66»). C: the verse of the twist.
- **Look C: one text size.** The setup and the turn are drawn at the same size (a long turn shrinks the whole block), so keep the turn short ("IN A MANGER", not "IN A FEEDING TROUGH"). When `--shift` moves the block down, the seasonal line moves to the top so the two never meet (owner, Dec 21 2026).
- **Look C's turn** (`--key`) is circled by a hand-drawn orange ring. `--key-style box` puts it in a filled orange box instead; use the ring unless the owner asks for the box.
- **Seasonal line.** `--season "ROAD TO CHRISTMAS"` («ПУТЬ К РОЖДЕСТВУ») adds the series line while a seasonal series runs. Leave it out otherwise.
- **Framing.** `--focus-x` / `--focus-y` (0 to 1) move the crop, `--zoom` crops in. For B and C, move the face to the right third.
- **Keeping text off the face.** `--max-width` (px) narrows the text block of B and C, `--scale` shrinks the type, `--shift` moves the block up or down. Long words shrink to fit on their own.
- **Look B's question is never small.** The question is the whole cover, so the script keeps it at 124 px or larger (the Figma covers use 131 to 180) whatever `--scale` or `--max-width` say, and prints a note when a line is wider than asked. When a long word reaches the face, do not look for a way to shrink it. In this order: (1) break the question into 3 lines, (2) choose shorter words for the same question, (3) move the face further right with `--focus-x` / `--zoom`, (4) pick another shot. The question may lie over a shoulder or clothes, never over the face.
- **Look A darkness.** `--dim` (default 0.30) darkens the whole frame; raise it for a lighter frame so the title still floats.
- A different look (colour, position, a new seasonal line) is a change to `scripts/make_cover.py`; it is plain Pillow code. Change it only with the owner's OK: the three looks are the series' face.

## Rules for all three

- **Clean film frames only**, taken from the film itself. Never a frame of our own rendered video (it has titles on it).
- **Three DIFFERENT shots per story.** The same three shots in every language, with each language's own words.
- **No text over a face. Nothing in the bottom-right corner** (YouTube shows the duration there).
- **The cover never repeats the video title.** Each cover gets its own title that adds to its words; write the pairs down for publishing.
- **Literally true** to the passage, like every other line of the series.
- **Rotation.** The look that leads the test alternates from video to video, so the channel grid shows different looks side by side.

## Check every cover before showing it (required)

1. Open the JPG and look at it. Text on a face or a key object, a word cut at an edge, anything in the bottom-right corner: fix with the options above and render again.
2. Shrink it to 320 px wide (phone size). Every word must still read.
3. Put the three side by side, then next to the previous story's three. They must look like the same series and not like the same cover.
4. Name each cover's message in one line when you hand them over (A: what happens, B: the question, C: the twist).

Save them as `covers/cover-<lang>-A.jpg`, `-B.jpg`, `-C.jpg`. Give the file names different words, not only a different letter case: some systems treat `a.jpg` and `A.jpg` as one file.

The master of the look is the owner's Figma file. A team that works in Figma may clone the newest row there instead; the script exists so that no team needs Figma.
