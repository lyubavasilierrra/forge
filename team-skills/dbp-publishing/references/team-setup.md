# Team setup (fill in once per language team)

This file holds the team's own values. The shared copy of the skill keeps the column empty. Each team fills in its own copy after installing it, and never commits or shares the filled copy. Write no personal data here: no emails, passwords, phone numbers or private links. Handles and names that are already public on the channels are fine.

## Channels

| Value             | Meaning                                                                                                                                                      | This team |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| `{{YT_CHANNELS}}` | Each YouTube channel's public name and @handle, one per language. Check the handle on youtube.com before using it: a similar handle may belong to a stranger |           |
| `{{YT_SWITCH}}`   | How to switch to each channel in Studio (avatar menu → Switch account → channel name)                                                                        |           |
| `{{META_TARGET}}` | The name Business Suite shows for the Facebook page + Instagram account pair to post to                                                                      |           |
| `{{LANGUAGE}}`    | The video language setting per channel                                                                                                                       |           |
| `{{CATEGORY}}`    | YouTube category (e.g. People & Blogs)                                                                                                                       |           |

## Schedule

| Value                                       | Meaning                                                                                                        | This team |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------- |
| `{{TIMEZONE}}`                              | The time zone the calendar uses (e.g. Europe/Kyiv). Check that Studio and Business Suite show the same zone    |           |
| `{{LONG_FORM_DAYS}}` / `{{LONG_FORM_TIME}}` | Long-form days and time per channel                                                                            |           |
| `{{SHORTS_TIMES}}`                          | Short times per channel (e.g. EN 02:00 = evening in the US, RU 13:00 or 17:00)                                 |           |
| `{{META_IG_LINE}}` / `{{META_FB_LINE}}`     | The Instagram line pointing to YouTube (no link) and the Facebook line before the long-form link, per language |           |
| `{{FB_HASHTAGS}}`                           | How many hashtags on Facebook (default 2; Instagram takes the full set)                                        |           |
| `{{FB_DAILY_LIMIT}}`                        | Facebook posts per day (default 1)                                                                             |           |
| `{{WEEKEND_RULE}}`                          | e.g. "weekend posts are in the schedulers by Friday"                                                           |           |

## YouTube defaults

| Value                        | Meaning                                                                                            | This team |
| ---------------------------- | -------------------------------------------------------------------------------------------------- | --------- |
| `{{PLAYLIST}}`               | Long-form playlist name per channel (Shorts never go in a playlist)                                |           |
| `{{CARD_CHANNEL_TEXT}}`      | Channel card message and teaser at 0:00 (e.g. "Watch. Reflect. Pray." / "Subscribe for more")      |           |
| `{{CARD_PLAYLIST_TEXT}}`     | Playlist card teaser at the last subtitle cue (e.g. "All devotionals")                             |           |
| `{{PINNED_COMMENT}}`         | The pinned-comment line per language, with `<url>` where the scene link goes                       |           |
| `{{UTM_CAMPAIGN}}`           | Per channel, e.g. `daily_bible_pause_en`                                                           |           |
| `{{TAGLINE}}`                | The series line near the end of every long-form description, per language                          |           |
| `{{FILM_PAGES}}`             | The jesusfilm.org/watch pages of the films the team uses, in its language (for the pinned comment) |           |
| `{{REQUIRED_TAGS}}`          | Tags every long form carries in this language, and tags it must never carry                        |           |
| `{{DESCRIPTION_FIRST_LINE}}` | A fixed first-line pattern, if the language has one (RU: «Евангелие дня: От Луки X:Y–Z.»)          |           |

## Where things live

| Value                        | Meaning                                                                                                           | This team |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------- |
| `{{STORY_FOLDER}}`           | The story's folder (finals, covers, captions files, .srt, README log)                                             |           |
| `{{STAGING_ROOT}}`           | A folder for upload staging (hard links, not copies) and the lock file                                            |           |
| `{{CALENDAR}}`               | The team's calendar artifact link, and whether this session writes its rows or messages a calendar keeper session |           |
| `{{STORY_PAGE}}`             | Where the story page link is kept (the story log's header, or the calendar's `stories` doc)                       |           |
| `{{CHANNEL_ROUND}}`          | The daily or weekly session or scheduled task that does post-live steps and audits, if the team has one           |           |
| `{{PUBLISH_WITHOUT_ASKING}}` | yes / no: after the person approves the videos and covers, publish without asking again                           |           |
| `{{SETUP_BACKUP}}`           | Where the filled copy of this file is backed up, outside the skill folder                                         |           |
| `{{REPORT_LANGUAGE}}`        | The language to report to the person in                                                                           |           |

The team's Claude uses the person's own signed-in browser. It never signs in for anyone, never types passwords or codes, and never changes account, channel or page settings.
