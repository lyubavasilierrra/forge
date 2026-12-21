---
name: dbp-shorts
description: Plan, write, cut and check the vertical Shorts and Reels of a Daily Bible Pause story. Covers the four kinds made today (short devotional, film scene, reflection, insight), the words each one needs in the script, how each is built, and the checks before it is shown. Use whenever someone proposes or writes Shorts for a story, cuts or renders one, reviews a finished Short, or asks which Shorts a story gets.
---

# Daily Bible Pause: Shorts

Every story gets three Shorts in each language, cut from the approved long form. A fourth, the insight Short, is made only when the calendar has a free day for it.

| Kind                 | Length            | What it is                                                             | Voice          | Made      |
| -------------------- | ----------------- | ---------------------------------------------------------------------- | -------------- | --------- |
| **Short devotional** | about 60 to 160 s | The whole devotional in small: hook, film, one thought, the question   | narrator, ×1.2 | always    |
| **Film scene**       | about 30 s        | The scene itself with its Bible words, a question card and a turn card | the film's own | always    |
| **Reflection**       | 25 to 40 s        | The strongest lines of the reflection glued into hook, turn, payoff    | narrator, ×1.2 | always    |
| **Insight**          | 30 to 60 s        | One history or language fact as an animated explainer                  | narrator, ×1.2 | sometimes |

Not made now: the intro Short (there is no spoken opening to cut it from) and the verse-of-the-day Short (paused, it repeated the reflection Short).

The Shorts are written together with the long-form script and approved with it, on the story page's Script tab. Nothing is voiced or rendered before that approval. "Script approved" covers the Shorts only if the owner said so about the Shorts.

## Rules for every Short

- **They follow the long form.** When the long-form script changes, every Short's script is re-read and updated in the same turn, in every language, without the owner asking. A Short already voiced or cut from the old text is re-cut.
- **Literally true.** Every card and line matches the passage and the long form. Lines are taken from the approved long form, never newly invented, except the hook and the question of the short devotional.
- **Film length (Content ID).** The film part WITH ITS SOUND is at most about 20 s (the film-scene Short up to 30 s). A Short with 48 s of film-with-sound was blocked worldwide. The silent moving backdrop under the hook and the thought is allowed on top of that (owner, Dec 21 2026: moving film, never stills; the higher Content ID risk is accepted).
- **Film speed.** Film plays at ×1.0 in every Short. The ×1.05 speed-up belongs to long forms only: a Short cut from a long-form pack inherits it, so set it back.
- **Voice speed.** Narration plays at ×1.2 in Shorts (the long form's pace feels slow here).
- **Sound.** Every Short except the film scene carries the long form's own music bed, 18 to 20 dB under the voice, each Short starting at a different part of the bed. The film scene keeps the film's sound from its first second to its last.
- **Safe zone (9:16, 1080×1920).** Text ends by x = 920 (the like and comment rail), nothing below y = 1440, nothing under the top status strip, the lower third stays light. Measure on frames, never by eye.
- **Faces.** Every shot is cropped so no face is half off the edge and no text lies on a face or mouth. If automatic cropping fails, set the crop per shot by hand.
- **The picture always moves.** Backdrops are moving footage from the story's OWN scene (slowed to ×0.7), never still frames or push-ins on stills (owner, Dec 21 2026: «С чего ты взял, что мы теперь показываем статичные кадры?»). Take backdrop footage only from the scene itself: set the source range exactly (`--bg-to`), because a whole film chapter also holds earlier scenes (The Shepherds showed the Annunciation under the reflection).
- **No repeats inside a story.** Each Short asks its own question from its own angle. Put the titles and first description lines of the story's Shorts side by side, per language; if two share the question or the main words, rewrite the later one. (Three same-question Shorts in a row got 1,843 views, then 15, then 20.)
- **Same set in every language.** The owner picks the set; each language adapts the words (`dbp-language-adaptation`). The same piece goes out on the same day in every language.
- **Stills before a full render** for any new card or look.

## 1. Short devotional

The long form in about a minute or two, for viewers who will not open the long video.

**In the script:** a hook of 2 lines (new, not the long form's first line), the film window (verses, about 18 s), ONE thought (the reflection sentences that carry it, in order, unchanged), and the title's question as the last line.

**Shape:** kinetic hook (2 lines, voice A) → film at ×1.0 with its own sound → the one thought → the question as the last card and last spoken line. Nothing after the question.

- **Copy the last approved short devotional** (John Is Born v2, Dec 21 2026) for look and settings, never an older story's script or a default.
- The hook plays over the MUTED film footage that leads straight into the film part, so it runs on without a seam. Never a still frame with a wall of text. One sentence per card (two sentences = two cards). The hook text never touches the logo; the logo is small, at the top.
- The film fills the whole 9:16 frame, as in the long form. NEVER a film window with a dark band or box under it (The Shepherds v1, Dec 21 2026: «совсем другой внешний вид... видеоклип сломан»). Film captions use the long form's style, the scrolling Scripture quote with verse numbers, a little below the middle. On a close-up where the text would cross a face or mouth, zoom that shot so the face sits above the text.
- The thought's text sits low, about 65% down the screen, above the bottom controls. Never mid-screen over faces.
- Mix: voice about −19 LUFS; music about 20 dB under it; film sound at the voice's level. A quiet take is raised on its own, never by raising the whole file.
- Only the hook and the question are newly voiced; every other sentence reuses the long form's recording.
- Listen to the hook before cutting: a reused recording can carry an old spoken date.

## 2. Film scene

The scene from the film with its Bible text. It shows what happened; only the last card turns toward the viewer.

**In the script:** the verses of the window, an opening question card, one full-sentence verse card (exact Bible text with its address and translation), and a closing turn card.

- At most 30 s of film. Pick a window that is a whole beat. If the film voice starts right at the window start, start the window in a pause instead.
- Film sound is audible from the first second (rising in) to the last (fading out). No silent seconds.
- The film's spoken lines show as subtitles all the way through. The one verse card sits at the top (about y 180 to 430) so it never meets the subtitles.
- Open and close cards are contrast cards: the 1 or 2 weighed words large in a serif italic (the last one gold), small joining words small, the rest plain caps. Example: `Is this | *fear* | _or_ | *faith?*`. Give each card enough reading time (about 2 s extra at the open, 6 s at the close).
- The ending: one calm shot runs under the close card. If the scene ends too soon, slow its last shot; never pad with a sub-second shot from elsewhere. The music bed may rise as the film hushes.
- The caption describes what THIS clip shows. Credit the on-screen Bible text to its real translation (LUMO's narration is NIV).

## 3. Reflection

The thought of the devotional, on its own, for someone who has not seen the story.

**In the script:** 6 to 9 sentences from the reflection and conclusion, in the order they will play, with 3 or 4 emphasis phrases marked.

- Self-contained from its first sentence: open on a clear statement about God, prayer or people, never on a character the Short has not introduced.
- A montage of the strongest lines from anywhere in the reflection, glued into hook, turn, payoff without bending the thought. Check that every joined pair still says what the long form says, in one tense. Mostly one voice.
- One line on screen at a time, in phrases of 2 or 3 words split at punctuation.
- 3 or 4 weighty phrases are set larger in a serif italic; the last one is the payoff, the largest, in gold. No single word left hanging on a line.
- The backdrop shows Jesus speaking with people, never a bystander filling the frame. If the story's clip has too little of Him, take a shot from a neighbouring chapter of the same film, slowed to half speed. Crop each shot by hand around the faces.
- No commentary credit on screen unless the lines really come from the commentary paragraphs.
- The last on-screen line, after the closing thought and inside the safe zone, is the share line: "Share this video with someone who needs to know it." (Russian: «Поделитесь этим видео с тем, кому это важно знать».) The owner may ask for a subscribe line instead: EN "Subscribe for your daily Gospel.", RU «Подпишись на Евангелие дня.» (never «читать»).

## 4. Insight (only when the calendar gives it a day)

One history or original-language fact, told as a short explainer. About one story in two has room for it; make it only when the story has a sharp insight AND the calendar has a free day.

- Every insight Short uses a look the audience has NOT seen in recent episodes. Keep a log of which look each story used and check it first. Looks approved so far: rough paper, newspaper clipping, board with a travelling camera, notes over film, case board, ledger book, stop-motion paper collage.
- At most 3 fonts, ink plus one accent colour (orange `#ff7f53`). Bible quotes as page cuttings, at most 3 quote cards. Film stills as captioned photos. No text on light images.
- Credits on screen for the source of the fact. Only public-domain or CC0 images, logged with their licence.
- Ends on the question and a line that sends the viewer to the full video. No film tail.
- Insight Shorts get the Facebook slot first and always go to Instagram too.

## Building them

- Each Short is cut from the long form's finished source pack, so it reuses the long form's film, crop and recorded voice. Only new lines (the short devotional's hook and question, an insight's script) are voiced.
- Teams without the owner's render machine build them in Studio (Shorts Studio / Studio Manager), which holds the devotional components, music beds and voice presets. Nobody needs the voice service key.
- Order for a new story: pack → stills of every card → full cut → frame check → onto the story page for review.

## Before a Short is shown (required)

1. One frame per card or caption change, at full size: no text past the safe zone, no cut word, no text on a face, every face inside the crop.
2. A frame sheet to the very last frame: no frozen picture, no 1 to 2 s fragment of another shot at the end, the hold after the last card is 2 s or less.
3. Film-with-sound seconds counted (20 s, or 30 s for the film scene). The film ends on the last spoken word + 0.6 s at most: the last word whole (John: «Бога» was cut), and not one syllable of the next verse.
4. Sound: exactly one audio stream; the film voice in sync with the highlighted words on the FINAL file (not only the pack); music audible but under the voice; no silent second in a film scene.
5. Russian: headings and verse addresses in Russian («От Луки»), not "Luke".
6. Titles and first description lines compared with the story's other Shorts.
7. The checks in `dbp-story-run` → "Before any video goes on the page" (music bed, logo, backdrop range, verse cards).

Publishing, titles and captions: `dbp-publishing` and `daily-bible-pause-captions`.
