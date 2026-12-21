---
name: dbp-story-run
description: The one checklist for running a Daily Bible Pause story from its first message to the last scheduled post. Use at the start of every story session, after EVERY approval from the curator, and before EVERY reply to the curator in a story session, so each piece the approval unblocks starts at once and nothing is left undone in silence. Triggers: a new story session, "одобряю", "approve", "ok", "постим", a curator asking "что осталось?", "все?", or any story-session reply.
---

# Daily Bible Pause: running a story

The curator does three things only: reads, approves, and drags files into upload dialogs Claude has opened.
Everything else is Claude's job and starts on its own. The curator should never have to say "now make X".

## The pieces of every story

Each story has these 13 pieces, in EN and RU unless marked. FB and IG reuse the EN files.

| #   | Piece                                                   | Text approved in step 2 | Made by Claude in step 3                                       |
| --- | ------------------------------------------------------- | ----------------------- | -------------------------------------------------------------- |
| 1   | Long-form script                                        | yes                     | voice + render                                                 |
| 2   | Covers, 3 per language (A story, B question, C paradox) | (cover words)           | `dbp-covers`, then on the page                                 |
| 3   | Long-form titles, description                           | yes                     | captions file                                                  |
| 4   | Short devotional                                        | yes                     | cut + voice, ≤ ~20 s film with sound, moving backdrop          |
| 5   | Film-scene Short                                        | yes                     | cut, ≤ 30 s film                                               |
| 6   | Reflection Short                                        | yes                     | cut + voice                                                    |
| 7   | Shorts titles + descriptions                            | yes                     | captions files (YT, FB, IG)                                    |
| 8   | Community post (Amen image)                             | yes                     | square 1080x1080 image + caption, EN + RU                      |
| 9   | Long-form YouTube publish                               | —                       | upload, A/B/C test, subtitles, cards, end screen               |
| 10  | Shorts publish (3 × YT EN, 3 × YT RU, 3 × FB+IG)        | —                       | schedule at the calendar slots                                 |
| 11  | Community post publish                                  | —                       | schedule 10:00 Kyiv, EN + RU                                   |
| 12  | Post-live steps                                         | —                       | pinned comment (long), Related video (every Short), LIVE lines |
| 13  | Cleanup                                                 | —                       | work files to the trash, lock removed, tabs closed             |

A piece is never silently dropped. If a piece is left out, the page says so (`skip` with the reason) and the curator agreed in chat.

## The five stages and what each approval starts

| Stage         | Session title | What happens                                                                                                                                                                                                                        | Curator                        |
| ------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 1. Script     | ✍️            | Claude writes ALL text at once: pieces 1, 3, 4–8 (long form, every Short, the post, all titles), EN + RU, on the page's Script tab. Never the long form first and the rest later.                                                   | waits                          |
| 2. Approval   | ✍️            | —                                                                                                                                                                                                                                   | reads the Script tab, approves |
| 3. Making     | 🎬            | **The same turn the curator approves**, start every piece the approval unblocks, in parallel: long-form render, 3 covers per language, captions files, every Short, the post image. Each goes onto the page the moment it is ready. | waits                          |
| 4. Review     | 🎬 / 📱       | Each finished piece is on the page with a `waits` doc. Notes are fixed and answered on the page.                                                                                                                                    | reviews, approves              |
| 5. Publishing | 📱            | Approved = publish without asking again (`dbp-publishing`). Ask for all uploads in ONE message, check every tab yourself, schedule, read back, record.                                                                              | drags files                    |
| Done          | ✅            | Every piece scheduled and read back, every post-live step has an owner (a check-in), cleanup done.                                                                                                                                  | nothing                        |

Rules for each approval:

- "Approved" covers only what the curator named. If they approved the long form, ask about the Shorts and the post in the same reply.
- A text change in one piece (the long form) means checking every piece built from it (Shorts, post, titles) and updating them in the same turn, without being asked.
- Never wait for the long-form review before starting the Shorts, covers or post.
- Before approval: no voice, no renders, nothing that costs money, nothing on YouTube or Meta.

## The page is the checklist

The story page's Path shows one tile per step (`script`, `cover`, `long`, `shorts`, `post`, `pub`). Keep it true at all times:

- `steps/<step>-<lang>`: `done`/`total` count the pieces above (shorts total 3, post total 1, pub total = publish rows). `line` says in plain words what is still missing.
- `generating: true` while making; `waits` doc while the curator reviews; `problem` when broken; `skip` with a reason when left out.
- A `publish` row per piece × platform, status uploaded / scheduled / live.
- Write the page in the same turn as the change, before replying.

## Before any video goes on the page

The curator should never be the one who catches these. Check the FINAL file, not the working pack:

1. One full-size frame per text change: nothing cut, nothing past the edge, no text on a face, every face inside the crop.
2. A frame sheet to the last frame: no frozen picture, no stray fragment of another shot at the end.
3. Sound: exactly one audio stream; the first seconds and the last seconds listened to; music under the voice; the film's last word audible.
4. Film captions in sync with the film voice.
5. Each language: headings and verse addresses in that language.
6. Long form: 8:00 or less, and it ends within 20 s of the prayer's last word (YouTube's end screen).
7. Shorts: the extra checks in `dbp-shorts`.
8. Music bed: read the bed library's usage log first. Never a retired bed (`_retired/`, e.g. 11-santur-pad), never the bed of the neighbouring episode. Take the bed name from the log, never from an older story's script.
9. Logo: made with the shared logo script (`_assets/scripts/logo-overlay.sh`, Shorts `logo-overlay-short.sh`), small, at the top, no text touching it. Never rebuild it by hand. Look at the frame at 2.5 s.
10. Film end: the film window ends on the last spoken word + 0.6 s at most. Transcribe the window's last 5 s: the last word is whole and not one syllable of the next verse is heard.
11. Verse cards: a card is on screen only during the sentences that speak about that verse (about 3 s). Check each card's on and off time against the subtitles.
12. Backdrop under the reflection: only footage from this story's own scene. Look at a frame every 10 s of the reflection: no other scene of the chapter (The Shepherds showed the Annunciation).
13. Look and settings copied from the LAST approved story's final version, never from an older script or a default.

**When the curator's note is about something a rule could have prevented, write the rule into the skill in the same turn** (the installed copy and the `team-skills/` copy), then fix the video. A rule that lives only in one session's memory comes back as the same mistake in the next story (Dec 21 2026: stills, the film window, the retired bed, the big logo all returned this way).

Review media go on the story page, never into chat.

## Every reply ends the same way

Before sending ANY reply in a story session, go through the 13 pieces and write the last part of the message like this:

```
Готово: <pieces finished since the last message>
Делаю сейчас: <pieces running, with the time they will be ready>
Ждёт тебя: <only what needs the curator, one numbered line each>
Осталось у меня: <every piece not finished, with its date>
Тебе: <the one next action, or «пока ничего»>
```

Leave out a line that would be empty, except «Тебе:». Never end a reply with work outstanding and not say what it is.
Never block your own work on the curator: if a step needs them (a deletion, a sign-in), say so and carry on with every step that does not.

## Before you set ✅

Read the 13 pieces once more and check each against the page and the platforms (not your memory):

1. Every piece is made, approved, scheduled and read back (or `skip` with the curator's OK).
2. Every Short has Related video set, or a check-in that will set it after its go-live.
3. The community post is scheduled.
4. The long form's pinned comment is set, or has a check-in.
5. Cleanup is done (`du -sh` on the story folder) and noted in the README.
6. Calendar has been told about every scheduled piece.

Then rename the session to ✅ and send the final card.
