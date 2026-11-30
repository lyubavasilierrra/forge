# After it goes live

Some steps cannot be done while a post is only scheduled. Each one stays PENDING in the read-back table until it is done. A step that waits on another piece carries that piece's go-live time: Related video waits for the long form.

## How to catch the moment

- If the story session is still open, set a one-time check-in about 15 minutes after each go-live time and do that time's steps then. Use a scheduled task, a wakeup, or a timer the session can see. The long form's check-in also sets Related video on every Short of the story.
- Otherwise the team's daily channel round (`{{CHANNEL_ROUND}}`) does them. It reads the open PENDING rows from each story log.
- Never mark a step done from memory. Open the live page and read the value.

## Steps

| Piece                    | Step                    | How                                                                                                                                                                                                     |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------- | ---------------------- | -------- |
| Long form                | Pinned comment          | Post `{{PINNED_COMMENT}}` with this episode's scene link (below) as the channel, check the @handle, then pin it. Read it back: the pinned badge shows on the watch page                                 |
| Long form                | Own like                | Like it from the channel                                                                                                                                                                                |
| Long form                | Subtitles published     | On `/video/<id>/translations` the language row says Published, not Draft                                                                                                                                |
| Long form                | Test & compare running  | The thumbnail panel shows the test in progress. Change nothing in it until the test ends                                                                                                                |
| Every Short of the story | Related video           | PENDING until the long form is public: the picker lists only public videos. At the long form's go-live time + 15 min, set it on every Short of the story (`youtube.md`, Shorts step 5) and read it back |
| Short                    | Own like                |                                                                                                                                                                                                         |
| Meta reel                | Story with link sticker | Post a Facebook + Instagram Story with a link sticker to the long form. Log it as `LIVE …                                                                                                               | <lang> | story-link | Facebook and Instagram | no link` |
| Meta reel                | Own like                | On Instagram, also repost intro reels to the profile, if the team does that                                                                                                                             |
| Every piece              | Live link               | Add a `LIVE` line to the story log, set the story page row to `live` + URL, and send the calendar any new Meta links (`records.md`)                                                                     |

## Scene link for the pinned comment

Link to this episode's scene on jesusfilm.org/watch, so the viewer can go on to the whole film.

- JESUS film: `https://www.jesusfilm.org/watch/jesus.html/<chapter-slug>/<language>.html`. Take the slug from the film page's chapter links.
- LUMO (Gospel of Luke): find the matching scene the same way on the LUMO film page.
- Add the UTM: `?utm_source=youtube&utm_medium=pinned_comment&utm_campaign={{UTM_CAMPAIGN}}&utm_content=<story_slug>`.
- Open the link once before posting it.
- If the team adds a second line with the whole film in its language (`{{PINNED_COMMENT}}` says so), add it after a blank line, with `utm_content=<story_slug>_full`. Film pages: `{{FILM_PAGES}}`.

## When everything is live

When every piece of the story is live and its post-live steps are done, the story is finished for publishing. Tell the person in one line, with the links. The story session can then close (✅).
