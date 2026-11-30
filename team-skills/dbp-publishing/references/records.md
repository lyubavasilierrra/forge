# Records: story page, story log, calendar

Write all three right after each piece is scheduled, and again when it goes live. One record is not enough: the person checks the story page, the calendar plans the week, and the log is what the next session reads.

## 1. Story page: collection `publish`

The story page link is in `{{STORY_PAGE}}`. One row per piece, language and platform. The id is `<lang>-<piece slug>-<platform slug>`, e.g. `en-long-youtube`, `en-short-1-reflection-meta`, `ru-short-2-film-scene-youtube`. The rows usually exist already as `planned`: read them with `ArtifactData list`, then update each one with its `if_version`.

```json
{
  "lang": "en",
  "piece": "Short 1 · Reflection", // shown as is: "Long video", "Quiz post", "Short <n> · <label>"
  "platform": "YouTube", // or "Facebook and Instagram", "YouTube community"
  "date": "2026-11-30", // team time zone wall clock; "" while only uploaded
  "time": "17:00",
  "status": "scheduled", // planned | uploaded | scheduled | live
  "url": "https://youtube.com/shorts/..." // https only
}
```

- Uploaded but not scheduled yet: `status: "uploaded"`.
- Scheduled: `status: "scheduled"`, with the date, time and URL. YouTube gives the URL at upload, so write it now. Meta has no URL until the post is live.
- Live: `status: "live"`. Fill in the Meta URL now.

Write the rows of one item in a single `batch`. Never edit the page's HTML: the page renders from its database.

## 2. Story log

Append to the story log (`README.txt` in `{{STORY_FOLDER}}`), one line per piece and platform:

```
SCHEDULED <YYYY-MM-DD HH:MM> | <EN/RU/…> | <piece> | <platform> | <url or "no link yet">
LIVE      <YYYY-MM-DD HH:MM> | <EN/RU/…> | <piece> | <platform> | <url or "no link">
```

Piece tokens: `long`, `short-reflection`, `short-film`, `short-intro`, `short-insight`, `quiz-post`, `verse-post`, `amen-post`, `story-link` (the Meta Story with a link sticker). Platforms: `YouTube`, `Facebook`, `Instagram`, `YouTube community`. Facebook and Instagram get separate LIVE lines, because their URLs differ. Times are in the team time zone.

## 3. Calendar: collection `posts`

The team's setup says whether this session writes calendar rows itself or messages the calendar keeper (`{{CALENDAR}}`). Either way, the content is the same.

- **Read the slots:** `ArtifactData query` on `posts`, `where story == <Story>`. Planned rows have ids `plan-<story>-<kind>-<cut>-<channel>`.
- **When the piece is scheduled,** do two writes in one batch: delete the `plan-` row (with its `if_version`), then `set` the real row. If the plan row stays, both tiles show.

```json
{
  "story": "<Story>",
  "kind": "long|short|reel|post",
  "platforms": ["yt-en"],
  "status": "scheduled",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "duration": "m:ss",
  "title": "<title as published>",
  "link": "<url>",
  "links": { "fb": "", "ig": "" },
  "thumb": "/_blob/<asset id>"
}
```

Real-row ids: `<story>-long-<channel>` and `<story>-<short|reel|post>-<cut>-<channel>`. Channels: `yt-en`, `yt-ru`, `meta`.

- `thumb`: for a long form, the leading cover scaled to 480 px wide; for a Short or reel, the frame at about 4 s, 270 px wide (`ffmpeg -ss 4 -i <file> -frames:v 1 -vf scale=270:-2 -q:v 4 thumb.jpg`). Upload it as an asset of the calendar artifact; the result gives the `/_blob/<id>`. A reel cut from the same file as a Short reuses the Short's thumb.
- `duration`: `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>`, written as m:ss.
- A Facebook + Instagram row puts the Instagram URL in `links.ig`. Rows that belong in one tile but have different ids share a `group` value.
- A Short whose platforms run at different clock times gets one row per platform, each with its own date. Example: an English Short at 02:00 the next day on YouTube, and the same cut at 17:00 the day before on Meta.

If a calendar keeper writes the rows, send it the same fields in one short message: story, kind/cut, platforms, status, date and time, title and links. Include the local path of the leading cover (long form) or of the final mp4 (Short or reel), so the keeper can make and upload the tile picture; a row without it shows no thumbnail.

- A `scheduled` row turns into a posted tile by itself once its time passes. Update it only to add Meta links.

## Where the links are

| Platform               | URL                                                                                                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| YouTube long form      | `https://youtu.be/<id>`, shown in the upload dialog's details step                                                                                                                                              |
| YouTube Short          | `https://youtube.com/shorts/<id>`                                                                                                                                                                               |
| YouTube community post | channel → Posts tab, `a[href*="/post/"]` in the post's thread                                                                                                                                                   |
| Instagram              | open the post → copy link. Or, from Business Suite: the post's insights → Instagram tab, then decode the `u=` parameter of the `l.facebook.com` link. Write only the host and path, without tracking parameters |
| Facebook               | open the post from the page → copy link                                                                                                                                                                         |
