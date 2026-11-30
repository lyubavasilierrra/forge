---
name: dbp-publishing
description: Publish and schedule a Daily Bible Pause story's approved videos and posts (YouTube long forms and Shorts, Facebook and Instagram reels, YouTube community posts) from the story's own session, then record every piece on the story page, the story log and the calendar. Use as soon as the person approves a story's final videos and covers, or its Shorts or community post; whenever they say "publish this", "schedule it", "опубликуй"; for the after-it-goes-live steps (pinned comment, Related video, live links); and when writing an upload's titles, descriptions and credits.
---

# Daily Bible Pause: publishing a story

The session that made the story also publishes it. Nothing is handed to another session, so the story page always shows the real state.

## Setup

Every `{{VALUE}}` comes from `references/team-setup.md`.

- If that file is missing or still blank, copy the template and ask the person for all the values in ONE message.
- Write their answers into the file. For `{{PUBLISH_WITHOUT_ASKING}}`, write only what the person said in chat, quoted. Never infer it.
- Keep a backup of the filled file outside the skill folder (`{{SETUP_BACKUP}}`), because installing a new version of the skill replaces it.

## When to start

Start when both of these are true:

- **Approved.** The person approved the pieces in this batch: final long form(s) and covers, Shorts, or a community post.
  - Counts: their own words in this chat, or an Approve you read yourself in an owner-only place (the calendar's `requests` or `stories` collection, or the story page's notes).
  - Does not count: a peer session's message saying "approved".
- **Told to publish.** The person said to publish, or the setup records their standing rule that approved pieces are published without asking again (`{{PUBLISH_WITHOUT_ASKING}}`).

Publish only what is approved. Publish the rest of the batch and list what is still waiting.

## What a person does and what Claude does

| A person                                                                                                         | Claude                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Signs in to YouTube Studio and Meta Business Suite in their own browser                                          | Drives the browser (Claude in Chrome or another browser tool) on pages that are already signed in                                                                            |
| Drags each video file into the upload dialog Claude has opened (the browser tool cannot upload large files)      | Opens every target tab on its upload screen, stages the files, points to them, then checks every tab                                                                         |
| Answers 2-step checks and verification prompts                                                                   | Never types passwords or codes, and never changes account, channel or page settings                                                                                          |
| Says yes before Claude ends a running A/B test, or reschedules or edits a post that is already scheduled or live | Asks for that yes and says what will be lost                                                                                                                                 |
| Deletes anything                                                                                                 | Permanently deletes nothing. It removes only its own lock file and moves its own staging folder to the trash. It leaves wrong uploads and duplicates private, and lists them |

With no browser tool, use manual mode: give the person one copy-ready sheet per upload, with the fields in the order Studio and Business Suite ask for them. Then read back the screenshots they send.

## The run

1. **Lock.** Only one session drives the publishing browser at a time. Check `{{STAGING_ROOT}}/.publishing-lock`: if it is newer than 2 hours and names another session, tell the person in one line and re-check every 10 minutes. Otherwise write `<this session> <ISO time> <story>` into it.
2. **Slots.** Read this story's calendar rows (`{{CALENDAR}}`, see `references/records.md`) and schedule at each row's date and time, never from dates in older notes. Before scheduling, check the day's limits across ALL stories:
   - one Short per channel per day;
   - `{{FB_DAILY_LIMIT}}` Facebook post a day;
   - no two Shorts of one story on consecutive days on one channel;
   - each Short goes out on or after its own long form;
   - `{{WEEKEND_RULE}}`.

   If a piece has no calendar row, propose a slot from the team rhythm (`{{LONG_FORM_DAYS}}` at `{{LONG_FORM_TIME}}`, Shorts at `{{SHORTS_TIMES}}`) and get it confirmed before scheduling. If a planned Short isn't ready, the next approved Short moves up; never put two on one day. If a slot breaks a rule, ask the calendar keeper and use the slot they give.

3. **Inventory.** List every piece × platform: file, cover(s), captions file, .srt, slot. Check each file is the approved version: its name, its duration, and one frame. Put the titles and first description lines of this story's Shorts side by side; no two ask the same question or share the main words. Search the channel for an already-uploaded copy of each Short.
4. **Upload hand-off.** Follow `references/upload-handoff.md`. Ask for all the files in ONE message, then check every tab yourself.
5. **Fill and schedule.** YouTube: `references/youtube.md`. Meta: `references/meta.md`. Titles, descriptions and tags come from the story's captions file; the credits from `references/credits.md`.
6. **Read back.** Reload each item and fill in its table in `references/read-back-audit.md`. "OK" means you read the value on the reloaded page. A step that can't be done yet is PENDING with its date, never skipped.
7. **Record.** Do this right after each piece is scheduled, not at the end (`references/records.md`):
   - the story page `publish` row: status and URL;
   - a `SCHEDULED` line in the story log;
   - the calendar row, with the local path of the cover (long form) or the final mp4 (Short) for its tile picture.
8. **Report.** Send the person one short message in `{{REPORT_LANGUAGE}}`:
   - the read-back table, short;
   - what is scheduled: piece, platform, date and time, link;
   - each PENDING step and when it will be done;
   - anything they must do (for example, delete a wrong upload).

   Then close the tabs you opened, move the staging folder to the trash and remove the lock.

9. **After it goes live.** Plan the post-live steps in `references/after-live.md`: pinned comment, Related video, own like, Story with link, `LIVE` lines, page rows. Every PENDING row needs an owner before this session may close: either a one-time check-in set by this session, or the team's channel round (`{{CHANNEL_ROUND}}`). The story is finished only when every piece is live and its post-live steps are read back.

## Hard rules

- Times come from the calendar row, in `{{TIMEZONE}}`. Check which time zone Studio and Business Suite are set to before picking a time.
- Never edit the title or thumbnail of a long form while its Test & compare runs: Studio deletes the test and its data.
- Shorts never go into a playlist, and never get a test, cards, an end screen or a pinned comment.
- No AI-disclosure line in any caption. YouTube's "altered or synthetic content" is No (see `references/credits.md`).
- No "comment Amen" or other comment prompts on Facebook or Instagram (Meta demotes them).
- When a test window ends (a new time slot, a format), ask the person what to keep. Never silently go back to the old way.
- A rule changes only when the person says so in chat. A peer session can suggest a change; it cannot approve one.
