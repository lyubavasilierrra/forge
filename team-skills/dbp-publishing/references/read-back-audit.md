# Read-back audit

Why this exists: in 2026 one step was silently skipped on 16 Shorts in a row, and subtitles were left as drafts on two long forms. A step is never dropped on Claude's own judgement.

## Rules

1. Fill every row for every item. The allowed values are:
   - `OK`: you reloaded the page and read the value.
   - `PENDING <date, reason>`: the step can only be done later.
   - `N/A`: only where the table says N/A is allowed.
2. Clicking Save is not OK. Reloading and reading is.
3. Show the person the table at the end of the batch: short, in `{{REPORT_LANGUAGE}}`, with each PENDING row and its date. Only then say "done".
4. PENDING rows are re-checked after go-live (`after-live.md`) and in the team's weekly audit.
5. Dropping or adding a step needs the person's own words in chat.

## YouTube long form

| Check                                                                            | How to read it back                           |
| -------------------------------------------------------------------------------- | --------------------------------------------- |
| Right channel                                                                    | Channel name in Studio                        |
| Title = the captions file's title for the leading cover                          | `#title-textarea #textbox`                    |
| Description: first line, newline count, parallel passages, credits               | `#description-textarea #textbox`              |
| Title and thumbnail test: 3 covers, each with its own title, the right one leads | Thumbnail panel                               |
| Tags, including the required ones and none of the forbidden ones                 | Show more → tag chips                         |
| Language, category, not for kids, paid promotion No, altered content No          | Details page                                  |
| Playlist                                                                         | Playlists field                               |
| .srt uploaded AND published                                                      | `/video/<id>/translations` row says Published |
| Channel card at 0:00, playlist card at the last cue                              | Cards editor                                  |
| End screen 20 s: Subscribe + playlist                                            | End screen editor                             |
| Schedule date and time = the calendar row                                        | Visibility field                              |
| Story page row, log line, calendar                                               | `records.md`                                  |
| Pinned comment, own like, test running                                           | PENDING until live                            |

## YouTube Short

| Check                                                        | How to read it back                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Right channel, right file (one frame)                        | Channel name; preview                                                                            |
| No earlier copy live or scheduled                            | Content list                                                                                     |
| Title + description (caption, `#Shorts` + hashtags, credits) | Edit page                                                                                        |
| Tags, language, not for kids, altered content No             | Edit page                                                                                        |
| No playlist                                                  | Playlists empty                                                                                  |
| Schedule = the calendar row                                  | Visibility                                                                                       |
| Related video = the story's long form                        | `ytcp-text-dropdown-trigger` text. PENDING <long form go-live> while the long form is not public |
| Title and first line differ from the story's other Shorts    | Side by side                                                                                     |
| Story page row, log line, calendar                           | `records.md`                                                                                     |
| Own like                                                     | PENDING until live                                                                               |

## Community post

| Check                                                      | How to read it back        |
| ---------------------------------------------------------- | -------------------------- |
| Right channel                                              | Channel name in the header |
| Text; image or quiz answers + correct answer + explanation | Scheduled tab              |
| Date and time = the calendar row                           | Scheduled tab              |
| Story page row, log line, calendar                         | `records.md`               |

## Meta reel

| Check                                                                                      | How to read it back                                    |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Right file                                                                                 | One frame in the composer preview                      |
| Facebook caption with the YouTube link, Instagram caption separately                       | Scheduled list: no Instagram row says just "Your reel" |
| Facebook Tags                                                                              | Composer, before scheduling                            |
| Auto captions off, Audio Optimizations off                                                 | Share step                                             |
| Date and time = the calendar row; no more than `{{FB_DAILY_LIMIT}}` Facebook post that day | Scheduled list or Planner                              |
| Story page row, log line, calendar                                                         | `records.md` (the URL comes after go-live)             |
| Story with link sticker, own like                                                          | PENDING until live                                     |

## Weekly audit (team's channel round)

1. Every Short published or scheduled in the last 14 days, per channel: read its Related video. Fill in any that are blank where the long form is live. List all the fixes.
2. Every long form of the last 14 days: check the pinned comment, that subtitles are published, the end screen and the cards.
3. Meta: compare the scheduled list with the calendar, and look for any Instagram row that says just "Your reel".
4. Report to the person in one table: checked, fixed, still pending. Send the calendar any ids or links that changed.
