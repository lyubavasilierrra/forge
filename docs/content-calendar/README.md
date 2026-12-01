# Daily Bible Pause content calendar

A month view of every post on YouTube (English and Russian channels), Facebook
and Instagram, published and scheduled, with a thumbnail, time and title on each
tile. Lyuba uses it for planning.

- Live page: https://claude.ai/artifact/BUdriP79dkGFDPR89MY1dt (private to Lyuba)
- Page source: `docs/content-calendar/index.html` (it only renders; the data is not in it)
- Data: the artifact's database, collection `posts`, one document per post
- Thumbnails: the artifact's asset store; local copies in `~/Desktop/Social Media/Calendar/thumbs/`

## Who writes the calendar

One writer only (from 2026-10-10): the **"Calendar" session** (local_44bbf027-2d85-47da-a007-99399f6735f4, Channel Management group; replaced the old-account session on 2026-10-20) (the session
that built this page) owns the `posts` collection. Other sessions do not write rows.
When Publishing (or any session) publishes or schedules a post, it sends that session
a short message with: story, kind/cut, platforms, status, date and time, title, links
(YouTube / Facebook / Instagram), local file path. The calendar session then makes the
thumbnail and writes the row. Analytics and other sessions send plan changes the same
way.

The recipe below is what the calendar session follows.

### 1. Make a thumbnail (small JPG)

```bash
T=~/Desktop/"Social Media"/Calendar/thumbs
# long form: the chosen cover
ffmpeg -loglevel error -y -i "<story>/covers/cover_B_....jpg" -vf scale=480:-2 -q:v 4 "$T/<story>-long-en.jpg"
# short / reel: a frame from the video at ~4 s
ffmpeg -loglevel error -y -ss 4 -i "<story>/shorts/<kind>.mp4" -frames:v 1 -vf scale=270:-2 -q:v 4 "$T/<story>-<kind>.jpg"
```

Copy it into your scratchpad (uploads must come from the working directory or
the scratchpad), then upload with the Artifact tool:
`{ url: "https://claude.ai/artifact/BUdriP79dkGFDPR89MY1dt", asset: true, file_path: "<scratchpad>/<name>.jpg" }`.
The result gives `/_blob/<id>`; that string is the row's `thumb`.
Thumbnails are vertical for everything except YouTube long forms (Shorts and all
Facebook / Instagram posts: 270x480 frame); long forms use the 16:9 cover.
A Meta reel cut from the same file as a YouTube Short reuses the Short's thumb.
Posts (`kind: "post"`: Community polls, verses, facts, carousels) are square tiles. Their thumb
is the first card, 240 px wide (`<story>/community/<lang>_1.jpg`); a poll or a post without an
image yet shows an icon for its type (poll, verse, fact, carousel), read from `cut`/id/title.
Layout (Figma "A3", 2026-10-12): each week is three lanes, YouTube EN, YouTube RU and
Facebook + Instagram. A long form shows its thumbnail and working name (from `story`, plus
"LUMO" when the id has "lumo"). Below a divider come the Shorts/reels, labelled only by type
(intro / verse / insight / refl. / teaser), taken from `cut` or from the doc id. Rows with
fb+ig land in the Meta lane. A planned row on yt-en+fb+ig appears in both lanes. The title
shows on hover. Clicking a tile opens an overlay with one button per platform the cut went
to that day.

### 2. Write the row (ArtifactData)

`action: "set"`, `url` as above, `collection: "posts"`.
Doc id: `<story>-long-<channel>` for long forms, `<story>-<short|reel|post>-<cut>-<channel>`
for vertical ones (e.g. `prodigal-long-yt-ru`, `martha-short-history-yt-en`,
`martha-reel-history-meta`). Keep this pattern: vertical rows with the same date and
the same `<story>`+`<cut>` render as ONE stacked tile with an icon per platform. To
pair rows whose ids differ, give them the same `group` value.
Updating an existing row (schedule moved, now live): `get` it first and pass its
`version` as `if_version`.

```json
{
  "story": "Martha",
  "kind": "short", // long | short | reel | story | post (carousel/image)
  "platforms": ["yt-en"], // any of yt-en, yt-ru, fb, ig (FB + IG same time = one row)
  "status": "scheduled", // published | scheduled | planned (in the plan, not uploaded yet)
  "date": "2026-10-07", // Europe/Sofia
  "time": "13:00", // optional, Europe/Sofia, 24 h (shown on hover only)
  "duration": "0:22", // video length m:ss, shown on the tile: ffprobe -v error -show_entries format=duration -of csv=p=0 <file>
  "title": "Martha Was Doing the Right Thing | Luke 10:38–40",
  "link": "https://youtube.com/shorts/-jIlYPvFJhw", // the post's own URL (matched to a platform by host)
  "links": {
    "fb": "https://www.facebook.com/61593746016419/posts/<id>",
    "ig": "https://www.instagram.com/reel/<code>/"
  }, // per-platform URLs, read before `link`; for a FB+IG row put the IG URL in links.ig, otherwise Instagram shows "No link yet"
  "thumb": "/_blob/<asset id>",
  "paid": true, // optional; a boosted organic post (gold dot)
  "group": "martha-history", // optional; forces rows into one stacked tile
  "campaign": true, // optional; hides the row (ad-campaign creatives that are not organic posts)
  "note": "redo, Meta dropped it" // optional; shown on hover and in the overlay
}
```

Planned rows use ids `plan-<story>-<kind>-<cut>-<channel>` and carry `story` + `cut`
(written on the tile, e.g. "Story A / intro"); thumb optional. When the real post is
scheduled or published, delete the `plan-` row and write the real one.

A `scheduled` row turns into a posted tile by itself once its date and time pass,
so there is no need to flip the status afterwards. Delete a row only if the
post was removed or cancelled.

## Content view and open decisions (`stories`)

Story page link (Lyuba, Nov 26): each story has its own page (Path, Script, Covers, Video,
Shorts, Post, Publish tabs; template `story-page-template.html`, first one
https://claude.ai/artifact/TiXNup1CPefhEqF9viJmvy for The Place of Honor). The story session
writes its link into the story's doc as `page: "<artifact url>"`; the calendar then shows a
page icon at the right of that story's row in "All content". The calendar stays the overview.

### Story page data (Nov 26)

The template holds no story data. It renders from its own artifact database, which the story
session fills with `ArtifactData`; the session never edits the page's HTML to change content.
When a collection is empty the page says "not yet" (or "Loading…" while it connects). Notes
(`notes`, written by the page itself) stay as they were.

Publish the page once per story (and once per curator language) from the template, changing
only `<title>`, with the media files (`files`) and these capabilities:

```json
{
  "dictation": {},
  "db": {
    "rules": [
      { "path": "story", "read": "view", "write": "owner" },
      { "path": "steps", "read": "view", "write": "owner" },
      { "path": "waits", "read": "view", "write": "owner" },
      { "path": "script", "read": "view", "write": "owner" },
      { "path": "publish", "read": "view", "write": "owner" }
    ]
  }
}
```

Later republishes (a new cut, new covers) only add files: omit `capabilities` so the rules
carry forward, then point `story/main.assets` at the new file. Language codes are lowercase
(`en`, `ru`, `zh`). Tab keys are `<kind>-<lang>`: `path`, `script`, `cover`, `post`, `pub`, a
Short's key (`refl`, `hist`, `insight`...), and the long form is the bare language (`en`).

**`story`**: one doc, id `main`.

```json
{
  "title": "The Place of Honor", // page heading and browser title
  "passage": "Luke 14:7–11", // subtitle, with "about" after a " · "
  "about": "Jesus' parable of the wedding guests", // short plain description
  "langs": ["en", "ru"], // switch order; a curator page lists one, shown as a single highlighted chip
  "shorts": [
    // Shorts tab switcher in this order: "1 · Reflection", "2 · History"
    { "key": "refl", "label": "Reflection" },
    { "key": "hist", "label": "History" }
  ],
  "assets": {
    // published file paths (or https URLs); ver labels the cut that notes attach to
    "en": { "src": "en-v2.mp4", "ver": "v2" }, // long form
    "refl-en": { "src": "refl-en-v1.mp4", "ver": "v1" },
    "cover-en": {
      "ver": "v4",
      "A": "cover-en-A.jpg",
      "B": "cover-en-B.jpg",
      "C": "cover-en-C.jpg"
    }
  },
  "hero": "hero.jpg", // a clean film frame of the scene (no text), published with the page; the header fades it into the page (Lyuba, Nov 27)
  "figma": "https://www.figma.com/design/...", // optional, Covers tab button
  "calendar": "", // optional; the orange icon above the title links to the content calendar by default, "" hides it (curator pages)
  "post": {
    // Post tab, per language; the page publishes avatar.png as the channel picture
    "en": {
      "chan": "Daily Bible Pause",
      "when": "Quiz · Thu Nov 26, 10:00",
      "q": "In Jesus' parable in Luke 14, what does the host say...?",
      "opts": [
        "\"Friend, move up to a better place.\"",
        "\"Give this person your seat.\"",
        "\"Stay where you are.\""
      ],
      "answer": 0, // index of the right option
      "ex": "In Luke 14:10 the host calls the guest...",
      "ver": "v1"
    }
  }
}
```

**`steps`**: progress for the Path cards (the only place progress shows; the tab row is plain text), id `<step>-<lang>`; `step` is one of `script`, `cover`, `long`,
`shorts`, `post`, `pub`. A missing doc shows "Not yet". Publish progress comes from the
`publish` rows when there are any (uploaded, scheduled and live count as done), so `pub-<lang>`
is only needed before the first row exists.

Until `script-<lang>` is done (`done >= total`, set it when Lyuba approves the script), the page
is in its start state (Lyuba, Nov 26): Path shows only the Script card with empty dashed
containers under it, and every tab except Path and Script is disabled. A page whose later steps
already have a steps doc or publish rows is never locked, so the script step can stay open
(e.g. 1 of 5 while the Shorts texts wait) once work on the long form has started.

```json
{ "step": "long", "lang": "en", "done": 3, "total": 3, "line": "5:46" }
```

Path look (Lyuba, Nov 27; bento since Nov 28): the overview has no tab row (a tile opens its tab;
the Path icon in the tab row leads back). It is a bento grid where each tile has the shape of what
it holds: Script is a page of text, Long video and Covers are 16:9 (other covers stacked behind),
Shorts is 9:16 (other Shorts stacked behind), Community post shows the quiz or image, Publish is a
strip with one bar per row. A tile with a picture shows it see-through while it waits for review and
solid once approved. Before the script is approved the later tiles are empty dashed shapes with
their names faint. The tile frame and the corner sign say the state:

| State | When                                 | Colour           | Corner sign                     |
| ----- | ------------------------------------ | ---------------- | ------------------------------- |
| work  | started, not finished                | gold `#d9b56a`   | none                            |
| wait  | a `waits` doc for this step          | orange `#e0843f` | eye in a softly pulsing circle  |
| stuck | the steps doc has `problem`          | red `#d2553e`    | pulsing dot; the line says what |
| done  | `done >= total`, everything approved | green `#86b88f`  | check                           |
| todo  | not started                          | grey             | empty dashed circle             |
| skip  | the steps doc has `skip`             | grey, dashed     | dash; the line gives the reason |

Something broke (a failed render, a missing file)? Add `"problem": "Render failed twice, retrying tonight"`
to that steps doc, and remove the field (`{"__delete__": true}`) once it is fixed. The bot is making
a step right now? Set `"generating": true` on its steps doc (dots with a light wave run over the
tile) and remove it when done. A step this story leaves out (no community post, say)? Set
`"skip": "No community post for this story"`; the tile turns dashed with that line, and later steps
do not wait on it (Great Banquet, Nov 30).

**Post tab** (`story/main.post.<lang>`): a quiz is `{chan, when, q, opts, answer, ex}`; an image post (verse, promise) is `{chan, when, img, q}` with `img` a published file (e.g. `post-ru-v1.jpg`) and `q` the caption (Lost Sheep, Nov 26). `post.<lang>` may also be a list (Amen post + verse post); the tab shows them one under another in list order.

**Dictation** (Lyuba, Nov 27): every text box on the page has a mic button next to Save (video and
Shorts notes, each cover's note, the post note), so she can dictate changes. Any new text box
added to the template gets one too: build it with `micButton()` and connect it with
`wireMic(button, textarea, sayFn)`; one dictation serves the whole page.

**Quiz text** (Lyuba, Nov 27): the `quiz` script part reads like the YouTube quiz post when written as
`Question: …` (`Вопрос: …`), then one `A. …` line per answer (`А.`, `Б.`, `В.` in Russian) with
`(correct)` (`(верный ответ)`) after the right one, then `Explanation: …` (`Пояснение: …`). Only that
language's quiz goes in each doc.

**Switcher labels**: a script doc may carry `label` ("Verse", "Quiz", "Promise"); the post part shows it in the Script switcher instead of the default "Post" (Lyuba, Nov 26). Short 3 shows in the switcher only when the story has a third Short (Dec 1); script parts `1` to `9` all read as Shorts.

**Script text markup** (Lyuba, Nov 26): in `script/<lang>-<part>.text`, plain lines are the text she
reviews (large light serif); `# ` is the story heading, `## ` a section ("Reflection", "Closing verse"),
and `> ` a technical note for the pipeline (voice, tags, cards, pauses, visuals), shown small and faded so
her eye skips it. Leave out what is not for review: no series name, no title line (titles live in the
Titles part), no pause marks inside the text, no markup syntax like `|*word*|` (describe styling in a `>` note).

**`waits`**: one doc per piece that waits for Lyuba, id `<tab>-<lang>`; `tab` is `script`,
`cover`, `long`, `post`, `pub` or a Short's key (`refl`, `hist`). There are no dots on the top
tab row (Lyuba, Nov 26). Instead its Path tile turns orange with an eye in the corner
and the line "Your review: <what>" (never red), and inside the Shorts switcher
the waiting Short gets the orange dot. `what` defaults to the Short's switcher label
("2 · History") or the step
name. Delete the doc as soon as she has answered.

```json
{ "tab": "hist", "lang": "en", "what": "2 · History" }
```

**`script`**: the exact text Lyuba reviews, id `<lang>-<part>`; `part` is `long`, `1`, `2`
(Shorts in `story.shorts` order), `quiz` or `titles`. She highlights the text and leaves artifact
comments, so change text with `str_replace` (anchors on untouched text survive) rather than
resending the whole field.

```json
{
  "lang": "en",
  "part": "long",
  "text": "THE PLACE OF HONOR | Daily Bible Pause | Luke 14:7-11\n...", // plain text, line breaks kept
  "note": "Draft 2, waiting for your edits", // optional, small line above the text
  "title": "Long video" // optional, replaces the default heading
}
```

**`publish`**: one row per piece, language and platform, id `<lang>-<piece slug>-<platform slug>`
(`en-long-youtube`, `en-short-1-reflection-meta`). The page sorts by date and time.

```json
{
  "lang": "en",
  "piece": "Short 1 · Reflection", // shown as is
  "platform": "Facebook and Instagram",
  "date": "2026-11-27", // Kyiv wall clock; "" while only uploaded
  "time": "17:00",
  "status": "scheduled", // planned | uploaded | scheduled | live
  "url": "" // https only; shown as a link button once status is live
}
```

A row can be written as `planned` as soon as the slot is known (no check, "Planned · <date>"). Left green check: uploaded, scheduled or live. The Path card for Publish is never done while an earlier step is still open. Right: a clock while `scheduled`, a link button when `live` with
a URL, nothing when `live` without one. The story session writes these rows itself while it
publishes (skill `dbp-publishing`, since 2026-11-30). For each line it adds to the README "LIVE LINKS"
block, `LIVE <YYYY-MM-DD HH:MM Kyiv> | <EN/RU> | <piece> | <platform> | <url or "no link">`,
update the matching row: `status: "live"`, `date`/`time` from the line, `lang` lowercased,
`url` from the line (or `""` for "no link"). Piece tokens map to labels: `long` → "Long
video", `quiz-post` → "Quiz post", Shorts → "Short <n> · <label>" from `story.shorts`.

Recipe (ArtifactData, one batch per update):

```text
ArtifactData action "batch", url <page url>, writes [
  {op: "update", collection: "steps",   doc_id: "long-en", data: {step: "long", lang: "en", done: 3, total: 3, line: "5:46"}, if_version: <v>},
  {op: "set",    collection: "waits",   doc_id: "hist-en", data: {tab: "hist", lang: "en", what: "2 · History"}},
  {op: "update", collection: "publish", doc_id: "en-long-youtube", data: {status: "live", url: "https://youtu.be/..."}, if_version: <v>}
]
ArtifactData action "delete", collection "waits", doc_id "hist-en", if_version <v>   // she answered
ArtifactData action "set", collection "script", doc_id "en-long", file_path <story folder>/script.json  // long text
```

Read a doc (`get` or `list`) before writing it again: every write to an existing doc needs its
`if_version`. Large text goes in through `file_path` with a JSON file.

Owner only (Lyuba, Oct 29): the calendar is shared by link, so the `stories` and `requests`
collections are readable and writable only by the artifact's owner (db rules `read`/`write:
"owner"`), and the list icon that opens this view shows only when `user.isOwner()`. Keep the
publish capabilities as `{assets: {}, user: {}, db: {rules: [{path: "stories", read: "owner",
write: "owner"}, {path: "requests", read: "owner", write: "owner"}]}}`.

The list icon in the calendar header opens "All content": one row per story (numbered in
release order, newest on top) with its thumbnail, title, passage and "done of total"
(orange until every piece is scheduled or published, then green). Opening a story shows a
table laid out as Lyuba sketched it (Oct 22): rows Long / Short / Post, columns EN and RU
(Meta reels are the EN cuts, so they sit in EN with small platform icons). Long forms show a
16:9 thumbnail with title and status, Shorts a row of vertical tiles labelled by type, posts a
square image with the format. It is built from the `posts` rows; an
orange dot marks a row still `planned`, with its due date (or "was due").

Clicking a pending cell shows where the work stopped. That comes from the collection
`stories`, one document per story, id = slug of `story` (`great-catch`, `rich-fool`,
`peters-denial`). **Each story session writes its own story document** (the only exception
to the single-writer rule, and only for this collection). Keep it current: add an item when
Lyuba has to decide something, remove it once she has.

```json
{
  "name": "Persistent Widow", // optional; the working name shown in the list (default: `story`)
  "passage": "Luke 5:1–11", // optional; used until a long form with a title exists
  "todo": [
    {
      "piece": "insight", // long | intro | clip | insight | refl. | verse | post
      "lang": "both", // en | ru | both (Meta counts as en)
      "stage": "Purity-law countdown Short: build it?", // the question itself, shown large; write it so it reads on its own
      "text": "Three topics for the insight Short.", // optional detail
      "options": ["Build it", "Change the idea", "Skip it"], // optional: 1-3 words each, they sit on one line as buttons
      "link": "https://www.figma.com/design/..." // optional: Figma cover, Claude Doc script, Studio project
    }
  ]
}
```

Write it with ArtifactData `set` (first time) or `update` with `if_version`.

Extra todo fields (Oct 23):

- `"video": "/_blob/<id>"`: a preview Lyuba can watch on the page. Shows a player and the
  comment box; Lyuba writes "approve" or her changes and presses Send (no approve button,
  on purpose: a stray click must not approve anything). Upload with the Artifact tool
  (`{ url: <calendar>, asset: true, file_path }`, read the artifact once first). Shorts go
  up as they are; a long form goes up as a light preview made in your scratchpad, e.g.
  `ffmpeg -i in.mp4 -vf scale=-2:480 -c:v libx264 -b:v 300k -c:a aac -b:a 48k prev.mp4`
  (must stay under 20 MB), then delete the local preview. Nothing is copied into
  `~/Desktop`. After approval, delete the asset (Artifact `delete` with `path` = asset id)
  so the store stays small.
- `"approve": true`: an approval question without a video (placeholder "Approve, or what to change").

### Starting a devotional (from Oct 31)

Every devotional runs in its own session NESTED under the Calendar session (Lyuba, Oct 31). Only
the Calendar session starts them, with `start_session` and the brief in
`docs/content-calendar/story-session-brief.md` plus the story's calendar slots.

- Scheduled: `devotional-kickoff-2` runs hourly on weekdays 08:00-18:00 as a dispatcher. It finds
  page requests (`requests` `{kind: "start", status: "new"}`) and planned long forms within the
  next 3 working days that have no session, marks them (`stories/<slug>.proposedAt`, request
  `status: "delivered"`), messages Calendar "START: ...", and archives itself.
- A turn started by a message or a schedule cannot start a session, only propose one, so Calendar
  answers a START message with a start card; Lyuba clicks it (or writes "запусти") and the nested
  session starts. When Lyuba asks Calendar directly, Calendar starts it at once.
- Page button: Lyuba opens a planned long-form tile and presses "Start this devotional" (owner
  only); the dispatcher picks it up within the hour.
  After her script approval the story session runs the rest on its own: video, covers, captions,
  READY TO PUBLISH, then the Shorts she approved.

November 2026 slot pattern (Mon/Wed/Fri long forms; RU long 08:00 + intro 08:30, EN long 13:00 +
intro 21:00 with FB): Mon story clip Tue RU 13:00 / EN 17:00 (YT+IG), rotation Short Sat
RU 13:00 / EN 17:00 (YT+FB+IG); Wed story clip Thu RU 13:00 / EN 17:00, rotation Sun same times;
Fri story clip Sat RU 17:00 / EN 21:00, rotation the next Tue RU 17:00 / EN 21:00 with FB.

### December 2026 and January 2027 (approved Nov 3)

Full plan: https://claude.ai/artifact/2b9cbe8zdKtNXrEysNBTts (from the "New Script" session).
From Dec 1: two long forms a week, Tue and Fri, RU + EN both 13:00 Kyiv (RU back from 08:00 on Nov 29;
an RU Short on a long-form day goes at 17:00), same story on both
channels. Each long form has two Shorts: the film-verse clip the next day and the rotation Short
(reflection / verse, alternating from The Beginning = reflection) on Thu for a Tuesday story and
on Mon for a Friday story; RU 13:00, EN 17:00 on YT + FB + IG (one FB post a day). Weekend and
Monday Shorts are scheduled in advance (no Monday work for Lyuba). Long rows carry `startBy`
(3 working days before; Dec 22 and Dec 25 start on Dec 14 so Christmas week is finished by Fri
Dec 18); the kickoff dispatcher uses it. RU-only: Thu Jan 7 Orthodox Christmas long form (the
Magi, Matthew 2:1-12, LUMO Matthew) + a shepherds Christmas-greeting Short; Tue Jan 19 Theophany
Short cut from the Jan 12 Baptism episode.

Film-source prep deadlines: JESUS ch. 1 + 2 and LUMO Luke 1:1-56 by Thu Nov 26; LUMO Luke
1:57-2:40 by Thu Dec 10; everything for January (incl. LUMO Matthew for Jan 7) by Fri Dec 18.

### One Short a day (from Nov 3, 2026; supersedes the slot patterns above)

Analytics found that on RU the first Short of a day got 437-1,300 views and any later ones 6-15
(12 of 12 days), so Lyuba approved: ONE Short per day per YouTube channel. Formats: reflection and
film-verse only (no word insight, history, verse-of-the-day; the reflection/verse rotation is
retired). Every story session makes BOTH a reflection and a film-verse; Lyuba picks one or both, and
a cut she rejects is not posted (its day stays empty, never doubled). Intros only on the RU
morning-test long-form days Nov 4, 6, 9, 11 (RU 08:30, EN 21:00, the only Short that day); none
from Nov 12. Shorts go into a queue, oldest story first, one per day at RU 13:00 / EN 17:00 (EN on
YT + FB + IG, the day's single FB post), skipping intro days and the RU-only Jan 7 / Jan 19 days.

### Shorts of one story never repeat (from Nov 12, 2026; checked step)

Lyuba via Analytics, 2026-11-12. RU Nov 9-11 had three Friend at Midnight Shorts on three days with
the same question: 1,843 views, then 15 and 20 (YouTube stopped after ~10 viewers each). Earlier
same-story runs with different angles (Boy, Widow) all got 1,100+. Before placing or moving any Short:

1. Never two Shorts of one story on consecutive days on the same channel (yt-en, yt-ru, Meta). Put a
   Short of another story between them, or leave the day for the next approved Short of another story.
   On Nov 12 every planned row from Nov 13 on was re-spaced this way (a story's 2nd Short now comes
   two days after its 1st, alternating with the next story).
2. Each Short of a story has its own question/angle. Before it is scheduled, the titles and first
   description lines of all that story's Shorts go side by side (EN and RU separately). If two ask the
   same question or share the main words, the later one goes back to the story session for a new
   title + first line before Publishing schedules it.
3. Publishing runs the same side-by-side check when it schedules; Analytics flags repeats weekly.

### Lyuba's answers (`requests`)

Every pick, note, Approve or Needs changes on the page becomes a doc in `requests`:
`{ key: "<slug>|<piece>|<en|ru>|<todo index or note>", slug, story, piece, lang, stage,
kind: choice|reply|approve|changes, choice, text, video, at, status: "new" }`.
The page shows each under its note as "waiting to be passed on" until the Calendar session
hands it to the story session (SendMessage to "🚧 <Story>") and sets `status: "delivered"`.
The story session then acts and removes or updates the todo item; it may set
`status: "done"`. Lyuba triggers delivery by saying "проверь заметки" to the Calendar
session; the morning "План на день" task also passes on anything still `new`.

## RU morning test (Oct 28 – Nov 11)

Lyuba approved on 2026-10-27, via Analytics: on RU long-form days (Wed Oct 28, Fri Oct 30,
Mon Nov 2, Wed Nov 4, Fri Nov 6, Mon Nov 9, Wed Nov 11) the RU long form goes out at 08:00 and
the RU intro Short at 08:30 (Kyiv = Sofia time), instead of 13:00 / 21:00. EN unchanged, other
RU Shorts unchanged. These yt-ru rows carry the note "RU morning test"; new rows for those days
get the same times and note.

## RU Shorts: no 21:00 (from 2026-10-27)

Analytics, week Oct 18–24: RU Shorts at 13:00 / 17:00 got ~700–1,200 views, the three at
21:00 got under 35 each (all intros, so slot and type are mixed). RU Shorts go at 13:00 or
17:00; RU intros on long-form days stay at 08:30 (morning test). EN Shorts keep 21:00 (the
best EN Short that week was at 21:00). One control point kept: the Bleeding Woman verse RU at
21:00 on Oct 27.

## Facebook slot

At most one Facebook post a day (from 2026-10-19). Which Short gets it (Lyuba,
2026-10-22): an **insight** Short (animated history or language explainer) first; on a
day without an insight, the intro on long-form days, otherwise the strongest Short. Insight
Shorts always go to Instagram as well.

## Reflection / verse rotation

From 2026-10-22 a story gets either a reflection Short or a verse Short, not both,
alternating (see the shorts playbook, section 0). The calendar plans only that one row.

| Story                  | Gets                                     |
| ---------------------- | ---------------------------------------- |
| Great Catch            | reflection (decided before the rotation) |
| Rich Fool              | reflection (decided before the rotation) |
| Bleeding Woman         | verse                                    |
| Jairus's Daughter      | reflection                               |
| Peter's Denial         | verse                                    |
| Peter's Confession     | reflection                               |
| Transfiguration        | verse                                    |
| Boy with a Spirit      | reflection                               |
| Follow Me              | verse                                    |
| Teach Us to Pray       | reflection                               |
| Friend at Midnight     | reflection                               |
| Not One Sparrow        | verse                                    |
| Do Not Worry           | reflection                               |
| Ready and Waiting      | verse                                    |
| The Fig Tree           | reflection                               |
| The Bent Woman         | verse                                    |
| Mustard Seed and Yeast | reflection                               |
| The Narrow Door        | verse                                    |
| The Great Banquet      | reflection                               |
| Lost Sheep             | verse                                    |

Add the next stories here when they are planned, continuing the alternation. From Oct 27 the stories follow Luke in order (Centurion dropped, Lost Sheep later).

## Static copy for Netlify

`build-static.py` freezes a snapshot (posts embedded, thumbnails copied, the analytics
dashboard added as `dashboard.html`) into a folder Lyuba drops into Netlify, by default
`~/Desktop/Social Media/Calendar/netlify/`. It does not update itself: rebuild and
re-drop it when she asks. Inputs: an ArtifactData `list` of `posts` saved with
`out_dir`, and a blob map `{asset id: local jpg}` (match the asset listing's sha256
against `~/Desktop/Social Media/Calendar/thumbs/`).

## Backfill status

Backfilled on 2026-10-09 back to the first post (Instagram, 2026-08-20). Known gaps:
the five Instagram-only posts of Aug 20–27 have no link (Business Suite does not
show the permalink). Carousels and ad-set rows have no duration. A few thumbnails
(Storm "fear", Pharisee "Pride", brand ads) are low-res screenshots.

## Blog-matched episodes (from Nov 6, 2026)

The jesusfilm.org blog team embeds our episodes in their posts (live for a year) and shared their
top-10 posts. Lyuba's call on Nov 6, 2026:

- Nov 20: "Sending of the Seventy-Two" (Luke 10:1-12, LUMO) for `bible-verses-about-missionary-work`.
  It is out of Luke order on purpose and replaces The Bent Woman.
- Nov 25: "The Place of Honor" (Luke 14:7-11, LUMO) for `humility-bible-verses`. It replaces The Narrow Door.
- The Bent Woman (JESUS ch. 30, Luke 13:10-17) and The Narrow Door (Luke 13:22-30) are parked. They
  go after the January series, not in December.
- The rest of the top 10 is already covered:
  - parables, trusting God, God's will, faith, bad-to-good: the November stories;
  - OT prophecies: The Beginning, Dec 1.
- Still open: Easter verses (Holy Week, March 2027) and Christian service (Luke 22, spring).

When an episode goes live, the Calendar session tells Lyuba which blog post and section it fits.

## Clip-first test (from Nov 10, 2026)

Lyuba decided this in Analytics on Nov 10. The next 3 long forms render with `--structure=clip-first`:
the film comes first, with no spoken opening and no cover; there is a 3-step stepper, and the verse
closes the reflection. The 3 stories are Do Not Worry (Nov 13), Ready and Waiting (Nov 16) and
The Fig Tree (Nov 18). Their long rows carry the note "test: clip-first (n of 3)".

When the Calendar session starts the story sessions for Ready and Waiting and The Fig Tree, the
start brief must say so. Everything else stays as usual: titles, covers, Shorts, slots.

Why: on 11 long videos about half the viewers left in the first ~20 s, during the spoken opening.
The baseline is 45% still watching at 0:30. Analytics compares 30-second retention once each video
has 15+ views.

## Default Short per channel (from Nov 10, 2026)

Lyuba decided this in Analytics on Nov 10, based on the share of viewers who did not swipe away:

- EN: reflection first. Reflection Shorts score 39%, film scene + question 29%.
- RU: film scene + question first. They score 58%, reflection 53%.

Each story still makes both Shorts on its two days, but the order differs by channel. On day 1, EN (YT, FB, IG)
gets the reflection and RU gets the film-verse; day 2 is the other way round. All planned
pairs were swapped this way on Nov 10. Lyuba can still pick the other cut for a given story.
Analytics re-checks per Short every Monday.

## EN YouTube Shorts in the US evening (from Nov 10, 2026)

Lyuba decided this in Analytics on Nov 10: EN YouTube Shorts go out at 19:00 New York time, which is 02:00 Kyiv
the following night. RU Shorts, all long forms and FB/IG reels keep their Kyiv slots.

In the calendar, each EN Short is split into two rows:

- the `*-en` row is YouTube EN only, dated the day after the planned day, at 02:00;
- the `*-meta` row is FB+IG at the original day and time.

Analytics compares the 2 weeks before and after, around Nov 24 to Dec 1. It looks at views in the first 48 h, the
share who did not swipe away, and the share of US views.

## Shorts pairs per channel (from Nov 10, 2026; replaces "Default Short per channel")

Lyuba decided this in Analytics on Nov 10:

- EN: intro or reflection. There is no film-scene Short on EN. The planned `*-clip-en` rows now carry `cut: "intro"`.
- RU: film scene + question, or reflection.

Why: on EN, the intro averages 385 views and 2.5 new subscribers, the reflection 237 and 1.7, and the film scene 195 and 0.
On RU, the film scene and the reflection each bring 4.0 subscribers per Short. Analytics re-checks weekly.
FB/IG rows were left unchanged for now; check with Lyuba.

## A Short every day (from Nov 10, 2026)

Lyuba's rule is a Short every day on every channel (RU, EN YT and FB/IG). If a planned Short isn't ready, pull the
next approved one forward instead of leaving the day empty. On Nov 10 the planned queue was pulled forward, so
Nov 10–30 has no gaps. Each Short still goes out on or after its own long form. From December (2 long forms a
week) a 3rd Short per story is needed to fill every day.

## YouTube Community posts (from Nov 10, 2026)

Decided by Lyuba with Analytics. Tue / Thu / Sat at 10:00 Kyiv, YouTube EN + RU, one format per day:

- Tue `post-verse`: the key BSB verse of the latest long form on a film frame. Short caption, no "watch the video".
- Thu `post-quiz`: a YouTube Quiz post, one Bible-knowledge question about the story, 3 answers. The explanation may point to the long video.
- Sat `post-amen`: one short promise line from the reflection, addressed to the viewer, big text on an image. Caption ends "Type Amen" / «Напишите «Аминь»». Community replies to the Amens.

Each post belongs to the latest long form published before it. Dropped: polls with personal questions, long texts, "new video" posts. A poll only as a choice ("which story next?"). Analytics compares likes + comments per 100 subscribers around Dec 1.
