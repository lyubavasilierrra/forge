# Facebook and Instagram (Meta Business Suite)

Go to Business Suite → Create reel and post to `{{META_TARGET}}`. Use one reel per tab and one video per reel. Keep the tab in front while the video loads: a hidden tab stops rendering.

## The reel

1. **Video.** The person adds it (see `upload-handoff.md`). Check that the preview shows the right file by looking at one frame.
2. **Customize post for Facebook and Instagram:** ON. Each platform then gets its own caption:
   - **Instagram:** the caption text, then `{{META_IG_LINE}}` (e.g. "Full devotional on our YouTube channel."), the full hashtag set and the credits. No link, because Instagram doesn't make captions clickable.
   - **Facebook:** the same text, then `{{META_FB_LINE}}` with the long form's link (e.g. "Watch the full devotional: https://youtu.be/<id>"), `{{FB_HASHTAGS}}` hashtags and the credits. Then fill the Tags field: type a tag, wait about 1.5 s, press Enter.
3. **How to enter captions.** Fill them only after the video has loaded. Use a JS paste event into the platform's box, so the person's clipboard is not overwritten. This replaced typing each caption in one type action. First locate the box by its tab: Facebook and Instagram tabs shift position, and an Instagram paste once landed in the Facebook box. Clear the box first (click, select all, Backspace), because a paste appends. If a hashtag popup opens, press Esc. Read back the start and the end of each caption.
4. **Thumbnail.** Pick a suggested frame that shows on-screen text (the first suggestion is often black), or use "Choose frame". **Never press "Upload image":** it opens a native picker and freezes the tab.
5. **Share step.** Turn auto closed captions OFF, because the video already has burned-in text. Turn Audio Optimizations OFF. Leave "Share to Facebook Story" on.
6. **Schedule.** Facebook and Instagram have separate date fields. In each, select all, type `MM/DD/YYYY`, press Esc. Type the time segments one by one: `05`, `00`, `P`. Typing "17" became 07, and typing "0500P" in one go left the minutes wrong. Then press Schedule.
7. **Read back.** Open the scheduled posts list (`…/latest/posts/scheduled_posts`) and read it as page text:
   - Each reel has a Facebook row and an Instagram row at the right time.
   - An Instagram row that says only "Your reel" means its caption saved empty. Fix it.

## Limits and rules

- **Facebook:** at most `{{FB_DAILY_LIMIT}}` post a day (Stories don't count). Never repost a video Facebook already has.
- **No comment prompts** ("write Amen", "comment below"). Meta demotes them.
- **Rescheduling or editing a scheduled or live post:** ask the person first. The scheduled list has no Reschedule button. Drag the card in the Planner. The new time must be at least 20 minutes ahead.
- **Facebook Tags can't be added** to an already scheduled post. Fill them before you schedule.
- **Discard unsent drafts.** An unsent composer draft confuses the next reel. Discard it before you start.

- **When the per-platform captions won't separate (Dec 2026):** in the composer the Facebook and Instagram boxes can mirror each other, and a script insert can save Instagram empty ("Your reel" on the scheduled list). What works: schedule with the Facebook caption, then on the scheduled list open the Instagram row → ⋯ → Manage post → Edit reel. Click the box, clear it with real keys (cmd+A, Backspace), then send a JS paste event with the Instagram caption. Never use execCommand delete/insertText or press Esc in that dialog: it shows "Reel details are temporarily unavailable" or "Exit without saving?". Next keeps the date and time; Schedule saves. Wait about 30 s, reload and read the row back.
- **Facebook link limit (Dec 2026).** Facebook allows 8 links a month in Page posts and reels without Meta One (resets on the 1st). Over the limit, a caption with a link is dropped SILENTLY in the reels composer: the reel schedules, but Facebook AND Instagram both show "Your reel" with no caption. Edit post then shows "Delete your link to finish posting". Never buy Meta One; use "{{META_IG_LINE}}" instead of the link on Facebook (fix: scheduled list → row → post details ⋯ → Edit post / Edit reel, click the box, JS paste, Schedule). Read every row back after scheduling: "Your reel" on a Facebook row means the same thing.
- **Tags:** on this account the Tags field says "only available for posts to a Facebook Page". Skip it.
