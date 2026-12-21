# Story session brief (Daily Bible Pause)

Every devotional runs in its own session, started by the Calendar session as a nested session
(Lyuba, 2026-10-31). The Calendar session's start message names the story, passage, film and
chapter, the long-form date and the Shorts slots; this file is the rest of the brief.

**MANDATORY: follow the `dbp-story-run` checklist (Lyuba, 2026-12-16).** It lists the 13 pieces of every story, what each approval starts the same turn, and how every reply ends (done / running / waits for you / left). Load it at the start of the session, after every approval and before every reply. Where this brief and the skill disagree, the skill wins.

Talk to Lyuba in Russian, plainly, without jargon. Files, commits and docs stay in English.

**MANDATORY: never skip a day; EN and RU in parallel (Lyuba, 2026-12-14).** If a video is late, it still goes
out THAT day, later than its slot: never move it to another day and never leave a channel's day empty. RU and
EN carry the same piece on the same day (RU 13:00 Kyiv, EN 19:00 New York), so publish both language twins
together; if one language is not ready, tell Calendar at once so it fills the day.

**MANDATORY: short onboarding, not a wall of text (Lyuba, 2026-12-11).** A curator who opens a new
story session must understand it in ten seconds. The Calendar's start message is already a short
card (story, passage, date, the five stages); everything technical lives in this file and in the
calendar rows, which you read yourself. Your FIRST reply, as soon as the story page exists, is
only this card, in the curator's language, nothing else (no plan, no file list, no rules):

```
✍️ <Story> · <passage>
Выходит: <weekday d month>, 13:00 (EN + RU)

● 1. Сценарий: агенты пишут и проверяют текст
○ 2. Твоё одобрение сценария
○ 3. Видео и обложки: делает Claude
○ 4. Твоя проверка видео и обложек
○ 5. Публикация

Всё смотри на странице истории: <story page link>
Тебе: пока ничего, позову, когда сценарий будет готов.
```

Move the filled dot as the story advances (● now, ✓ done, ○ later) and repeat this card, with the
next step for her, whenever a stage changes. Details go to the story page, not to chat.

**MANDATORY: the story page shows the real state at all times (Lyuba, 2026-12-03).** She made the
story page to see progress without asking. Every time something changes, write it to the page in
the same turn, before you reply to her: a render starts or finishes (`generating`), a piece goes
to her for review (`waits` doc), she approves it (steps `done`, delete the `waits` doc), a file
is uploaded, scheduled or live (`publish` row), something breaks or a slot is missed (`problem`).
Rename the session at each stage at the same moment (✍️ → 🎬 → 📱 → ✅). A turn that changes
the story's state and leaves the page or the title behind is a missed step, not a shortcut.
(The Beginning, Dec 2-3: approvals and uploads were never marked, the page still said "review"
and the title still said 🎬 while publishing was under way.)

**MANDATORY: "Show for review" checklist (Lyuba, 2026-12-07).** Stills, videos, covers and
scripts for her review NEVER go to chat (no SendUserFile, no attached frames). A user-level hook
(`~/.claude/hooks/block-review-files-in-chat.py`, PreToolUse on SendUserFile) blocks media from
`~/Desktop/Social Media`, `~/Desktop/Devos` and scratchpads. Every time something is ready for her:

1. Make a 720p crf23 faststart copy (stills: one contact sheet JPG) and `publish_files` it to the
   story page; remove the previous version's file.
2. Point the page at it: `story/main.assets["<key>-<lang>"] = {src, ver}` (Shorts / Video), or the
   Covers / Script tab's data; bump `ver`.
3. Set the `steps/<piece>` line to what she will see ("v2 on the page, waiting for your review").
4. Write a `waits` doc for the piece; answer her old timed notes (`status: "fixed"`, `reply`).
5. Add a README line, rename the session if the stage changed.
6. Only then reply in Russian: which tab to open, what changed, «**Тебе:** посмотри … на странице».

7. Name this session "✍️ <d/m> <Story>" with `mcp__ccd_session_mgmt__set_session_title` on
   "self", where <d/m> is the long-form date without the year, e.g. "✍️ 4/11 Boy with a Spirit"
   (Lyuba, Oct 31; date before the name since Nov 27 so long names never hide it). The stage emoji then moves ✍️ → 🎬 → 📱 → ✅; keep the date when you rename. Write `session: <this session's id>` into the
   story's doc in the calendar's `stories` collection (id = slug of the story).
   Then make the story page (Lyuba, Nov 26): publish docs/content-calendar/story-page-template.html
   as a new artifact with `<title>` set to "<Story>" and the capabilities listed in
   docs/content-calendar/README.md "Story page data" (one page with the EN/RU switch), write its
   link as `page: "<url>"` into the same `stories` doc, and open it in the right-hand panel with
   Artifact `open` (the story page, not the calendar). Never edit the page's HTML to change its
   content: the page renders from its own database, and you fill it with `ArtifactData` writes to
   the collections `story` (title, passage, about, langs, Shorts, asset paths, post, and `hero`: a clean
   film frame of the scene without text, published with the page for the header), `steps` (progress on
   the Path cards; add `problem: "<what broke>"` while something is broken, remove it once fixed),
   `waits` (one doc per piece that waits for Lyuba: its Path card says "Your review: ..."; no dots on the top tabs; delete it once she answers),
   `script` (the exact text per language and part: long, 1, 2, quiz, titles) and `publish` (one
   row per piece and platform, status uploaded/scheduled/live). Shapes and a recipe are in that
   README section. Keep it current as you go; new videos or covers are a republish that only adds
   files, followed by a `story` write pointing at them. This session publishes its own story
   (skill `dbp-publishing`, Lyuba Nov 30) and writes the publish rows itself, right after each
   piece is scheduled and again when it goes live, with a README line each time:
   `SCHEDULED|LIVE <YYYY-MM-DD HH:MM Kyiv> | <EN/RU> | <piece> | <platform> | <url or "no link">`.
   The Calendar session still owns the calendar `posts` rows: message it each scheduled piece
   (story, cut, platforms, status, date/time, title, link, file path). Post-live steps (pinned
   comment, Related video, LIVE lines) run from a one-time check-in at each go-live time.
   Your copy of the skill with the channel values filled in is ~/.claude/skills/dbp-publishing
   (team values in its references/team-setup.md; the repo copy in team-skills/ stays blank).
   Previews and notes for approval go on this page (Video and Shorts tabs have timed notes);
   rule 10's calendar upload is no longer needed once the story page exists.
8. A JESUS-film (1979) story is built the way the JESUS version of Bartimaeus was built (folder
   ~/Desktop/Social Media/Bartimaeus, README line 1: JESUS film ch. 32): the LUMO steps (segment,
   source key, scroll captions, x1.05) do not apply, the credits name the JESUS film, and the
   YouTube description mentions "the JESUS film" in its first two lines. Check the chapter
   against the film itself. Stories follow Luke in order: open by tying back to the previous
   episode where it fits.
   JESUS-film episodes take their devotional text from the Jesus Film materials on Lyuba's
   Google Drive (Lyuba, Nov 26): that scene's JF Sermon Project sermon (or the Advent sermon
   series) and, where one fits, a YouVersion plan; see memory jfp-drive-materials. Before you
   write, confirm the passage is actually shown in that JESUS chapter; if it is not (Lost Sheep,
   Nov 26: ch. 29 is Levi's meal, the parable is not in the film), tell Lyuba and offer LUMO.
9. Follow the recipe in /Users/mac/Forge/.claude/worktrees/devo-lab/docs/handoffs/devotional-new-story-kickoff.md exactly, and work in that worktree. It covers the film source, the storyteller writer, the checks, the RU script and the folder layout. Also follow the memory notes in /Users/mac/.claude/projects/-Users-mac-Forge/memory/ (MEMORY.md is the index), especially:
   - the storyteller path, opening rules, one insight explained, no source names aloud, no dashes, no worn moves;
   - the closing verse from elsewhere (pick one verified BSB verse yourself, no options since 2026-10-30);
   - RU gender-neutral address and the RU playbook.
     If the kickoff doc does not exist yet, stop and tell Lyuba in Russian that the recipe is missing.

10. Hard limits before Lyuba approves:
    - no voice recording, no ElevenLabs calls, no renders, nothing that costs money;
    - no publishing, and nothing in YouTube or Meta.
      Stop with the EN script and the RU script saved in the story folder, plus README.txt with the status line "script draft, waiting for Lyuba's edits".

11. End with the stage card only (above), dot on «2. Твоё одобрение сценария», plus the story page link and «Тебе:». Nothing else in chat (Lyuba, 2026-12-21: «мне нужно от тебя только чек-лист. Коротко, сценарий не нужно, я это не читаю»): no script summary, no closing verse, no doubts list. Put the closing verse and anything you were unsure about on the story page (a `> ` note in the Script tab).
    Do not ask "should I continue?". After her approval everything runs on its own, in this same session (Lyuba, 2026-10-31): voice and render, the three covers, the captions, and, once she approves the video and covers, publishing them yourself with the `dbp-publishing` skill (Lyuba, Nov 30: no hand-off to a separate Publishing session); then the Shorts she approved, published the same way. Ask her only for approvals.
12. Calendar rows this story owns (added by the Calendar session, 2026-10-22): query the content calendar (ArtifactData query, url https://claude.ai/artifact/BUdriP79dkGFDPR89MY1dt, collection "posts", where story == <this story>) and add every planned row to README.txt as a to-do list. Since Dec 9, 2026 (Lyuba): ONE Community post per devotional, YouTube EN + RU, 10:00 Kyiv, square 1080x1080 image; the type is the Amen image (promise line + "Type Amen"; if the line is not a promise, a call to read the passage), chosen by Analytics Dec 9. The older rotation, for reference: Tue = post-verse (the key BSB verse of the latest long form on a film frame, reuse the verse card; short caption, no "watch the video"), Thu = post-quiz (YouTube Quiz post: one Bible-knowledge question about the story, 3 answers, the explanation may point to the long video), Sat = post-amen (one short promise line from the reflection addressed to the viewer, big text on an image; caption ends "Type Amen" / «Напишите «Аминь»»). The calendar assigns each post to the latest long form before it, so a story owns exactly one. No polls with personal questions, no long texts, no "new video" announcements. This session makes the post (text + image, EN + RU) with its captions file, and schedules it with the `dbp-publishing` skill once she approves it (Saturday posts are scheduled by Friday). Do not make it before the script is approved.

13. Open decisions on the content page: whenever you wait on Lyuba (script approval, verse choice, topic choice, cover approval, opening/closing lines), write it into the calendar's `stories` collection, doc id = slug of the story (e.g. "lost-sheep"): { todo: [{ piece, lang, stage, text, options, link }] } — recipe in docs/content-calendar/README.md, section "Content view and open decisions". Remove items once she has decided. This is the only collection a story session writes.

8a. Script review on the story page (Lyuba, Nov 26; replaces the Claude Doc review below from
the next story on): put the scripts in the page's Script tab as `script` docs (rule 1), switcher Long / Short 1 / Short 2 / Quiz /
Titles, EN and RU behind the language switch, the exact spoken and on-screen words. Lyuba
reviews by highlighting text and leaving artifact comments; read them with ArtifactComments
(action "read" on the page url), apply them, and reply on each thread with what changed.
Do not make a Claude Doc for the script.
8b. Curator pages (Lyuba, Nov 26): once Lyuba approves the EN script, and only when a curator
language is planned for this story, publish one more page per language, titled
"<Story> · <language>" (e.g. "The Place of Honor · 中文"): only that language, no language
switch, never the EN or RU script; translated script, video, covers and post. Lyuba shares it
herself from the page's Share menu (Claude cannot), with a role that lets curators interact
(not view-only), or their note boxes will not save. Curators cannot use "Send to Claude", so
nothing wakes the session for them: when asked, read the comments and `notes` on their page
(8c) and apply their notes in this session.
8c. Reading Lyuba's notes (Nov 26): notes saved in the page's own boxes (Video, Covers, Shorts,
Post) wake no session; they wait in the page's `notes` collection. Artifact comments reach you on
their own only when she uses "Send to Claude" on the thread. So whenever she says she left notes,
read both: ArtifactData `list` of `notes` on the story page and ArtifactComments `read`. Fix each
one, then write `reply` (what changed) and `status: "fixed"` on each note doc, and reply on each
comment thread.

8. Shorts (Lyuba, 2026-10-22): at most 4 Shorts per story, 3 is fine. Intro and film-verse are always made; insight, verse and reflection only when this story has a strong one. From 2026-10-30 the review doc is split by language (Intro, Русский, English, Review): each language tab = long-form script, then the 3-4 Shorts (exact spoken/on-screen words per Short, then a visual line, dividers between them), then Captions. No verse options: pick the verse yourself. See docs/handoffs/devotional-new-story-kickoff.md step 8. Once she approves, make only what she approves, and tell the Calendar session (local_44bbf027-2d85-47da-a007-99399f6735f4 (Calendar)) which planned Short rows to drop. Details: docs/devotional-shorts-playbook.md, section 0.

9. Reflection OR verse Short, never both (Lyuba, 2026-10-22): they alternate story to story. Look up this story's turn in docs/content-calendar/README.md, "Reflection / verse rotation", and offer only that one in the Shorts table.

10. Previews on the calendar page (Lyuba, 2026-10-23): whenever you send Lyuba a video to approve, also upload it to the calendar artifact and put it in your stories todo item as "video": "/\_blob/<id>" so she can watch and press Approve / Needs changes there. Shorts as they are; long forms as a light 480p preview under 20 MB made in your scratchpad (no copies on the Desktop). Her answers reach you via the Calendar session. Recipe: docs/content-calendar/README.md, "Content view and open decisions".

11. Shorts from Nov 3, 2026 (supersedes 8 and 9): make BOTH a reflection Short and a film-verse
    Short; Lyuba watches both and picks. No intro (except on the RU morning-test days Nov 4, 6, 9,
    11), no word insight, history or verse Shorts. One Short a day per channel; the Calendar session
    gives the slots.

12. Shorts pairs per channel (Lyuba, 2026-11-10; this replaces the film-verse + reflection pair for EN):
    - EN: an intro Short plus the reflection Short. No film-scene Short on EN. EN YouTube Shorts go out at 19:00
      New York, which is 02:00 Kyiv the following night.
    - RU: the film-scene + question Short plus the reflection Short. No RU intro unless Lyuba asks.
      Lyuba picks one per day per channel. Follow the calendar rows for the dates.

13. Shorts of one story must not repeat each other (Lyuba via Analytics, 2026-11-12; checked step, not a note):
    - Each Short of the story asks its own question from its own angle. Before you send the Shorts to Lyuba or to
      scheduling, put the titles and the first description line of all this story's Shorts side by side, EN and RU
      separately. If two ask the same question or share the main words, rewrite the later one (title + first line)
      before it goes on. Why: Nov 9-11 RU posted three Friend at Midnight Shorts with the same question; the first got
      1,843 views, the next two 15 and 20 (YouTube showed them to ~10 people and stopped).
    - The Calendar session never puts two Shorts of one story on consecutive days on one channel; keep to its dates.

14. Share line on reflection Shorts (Lyuba via Analytics, 2026-11-18): every NEW reflection Short ends with a share line
    on screen. Since Nov 23, 2026 (Lyuba, so sharing does not feel awkward): EN "Share this video with someone who
    needs to know it." RU «Поделитесь этим видео с тем, кому это важно знать». (Before Nov 23: "Thought of someone? Send this to them." /
    «Подумали о ком-то? Поделитесь этим видео».)
    - Reflection Shorts only (not intro, film-verse or history Shorts).
    - It is the last on-screen line, in the closing seconds. It does not replace the closing thought and it stays inside
      the Shorts safe zone.
    - Already published Shorts stay as they are.
    - Why: reflection Shorts bring the most subscribers, but EN reflection Shorts get 0 shares (RU 1.8 per 1,000 views).
      Analytics compares shares per 1,000 views about 3 weeks after the first one goes out.
15. No spoken opening for now (Lyuba, Nov 26, Lost Sheep): every long form is film-first (below),
    so there is no EN intro Short either. EN pairs the reflection Short with a film-scene Short;
    the calendar's EN "intro" slots carry the film-scene Short. Until she brings openings back,
    this overrides rule 12's EN intro and "classic" below.
16. Film-first opening (Lyuba, 2026-11-20, Seventy-Two): every film-first long form (no spoken opening), in both
    languages, renders with `--structure=clip-first --intro=brand`.
    - What it shows: only a dark scrim, with the step row lit at the top from frame 0. There is no "N min" line and
      no story/reflection/prayer list.
    - Then lay the channel logo animation over it in post:
      `/Users/mac/Desktop/Social Media/Ready/work/logo-overlay.sh <in> <out> ru|en`.
    - The RU channel is «Библия ближе», never Daily Bible Pause.
    - The first seconds are SILENT (Lyuba, Nov 29, Great Banquet; caught in two stories in a row). The 3 s brand
      lead is footage from before the scene and used to play the previous scene's dialogue.
      `DevotionalVideo.tsx` now keeps the lead silent for `--intro=brand` (`silentLead`). For a finished video,
      mute it, don't re-render: measure the level in 0.1 s steps over 0-4 s, find where the old voice ends
      (Banquet: 2.3 s), mute to there and fade in (squared) to just before the first word:
      `ffmpeg -i in.mp4 -c:v copy -af "volume='if(lt(t,2.3),0,if(lt(t,2.95),pow((t-2.3)/0.65,2),1))':eval=frame" -c:a aac -b:a 192k out.mp4`.
      Listen to 0-4 s in the QA pass.
    - A plain clip-first render opens with the default cover ("4 min", the step list, DAILY BIBLE PAUSE on RU).
      Seventy-Two had to be redone because of it.
    - Classic (spoken opening first) or film-first: follow the story's calendar note, or ask Lyuba via the Calendar
      session.

17. December Shorts set and the SHORT DEVOTIONAL (Lyuba, Nov 30; rules from Analytics):
    - From Dec 8 every channel posts one Short a day, and two Shorts of one story never fall on neighbouring days.
    - WEEKLY FORMULA (Lyuba, 2026-12-07), replaces the old Tuesday/Friday sets: 2 stories a week, and EVERY story
      gets a long form + a short devotional + a film-scene Short + a reflection Short, each in EN and RU (FB+IG reuse
      the EN files). An insight Short only when the Calendar gives it a free day (about one story in two); in December
      there is no room for insight Shorts. The calendar rows give each date.
    - The short devotional goes out on both channels (RU, EN, plus the EN version on FB+IG). It condenses the
      whole devotional into one vertical video, 1-2 min, aiming for about 60 s. First test: RU Fig Tree, Nov 25:
      71% stayed to watch, against 50-56% for regular RU Shorts. But reach stopped after day one, and only 16% saw the end.
      1. The opening hook is 3-5 s, as in Fig Tree.
      2. The film reading is 20-25 s, key verses only. HARD CAP (Lyuba, 2026-12-14): never more than ~20 s of
         film in any Short (film-scene Shorts stay within their own ≤30 s rule). Zechariah's short devotional v1 used
         48 s of LUMO and Lionsgate blocked it; Lyuba also thinks long film stretches hurt views. Cut the film first.
      3. Then one thought, about 20 s. A longer explanation is where viewers left (~0:57).
      4. End on the main question that the title promises, and make it the very last thing on screen. The last card
         can carry the question. Put no extra verse quote or "ask yourself" card after it: Fig Tree ran 40 s past the
         question and lost more than half of the viewers who reached it.
      5. No "the parable ends" style line before the real end. The second dip came exactly there (~1:12).
      6. The title opens with the call to subscribe, then the question (Lyuba, Dec 1: the Shorts feed shows only
         the first line). RU «Подпишись на Евангелие дня! <question> | Луки N», EN "Subscribe for Your Daily Gospel!
         <Question> | Luke N". The question stays in the title for search.
    - Analytics compares these with regular Shorts (views, share of viewers reaching the question, subscribers,
      comments) and gives a verdict after a month.
