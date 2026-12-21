# YouTube Studio

The selectors here worked in late 2026; Studio changes them now and then. Prefer the scoped selectors over coordinates, and after every save reload the page and read the field back.

## Before anything

- Check the channel first (`{{YT_CHANNELS}}`): the avatar menu, or the channel name in Studio's left column. If Studio shows "Oops… you don't have permission", the browser is signed in as the other channel. Switch via `youtube.com/channel_switcher` or Switch account, then reload studio.youtube.com.
- Studio's time zone is the account's. Check it once under Settings → General, and convert each calendar time on its own date.

## Long form

Do the steps in this order. Setting the A/B test after the description can wipe the description.

1. **Title and thumbnail test.** Open A/B Testing → "Title and thumbnail". Slot 1 is the leading cover with its own title, then the other two covers, each with its paired title. Rotate which cover type leads from story to story. Upload the covers with the browser tool's file upload into the dialog's three `input[type=file]`, in DOM order (copy the files to a scratch folder first: hard-linked files are refused). Set the titles with a synthetic paste (below), then "Set test". Re-check that each cover sits with its own title. Two versions of one story (e.g. the JESUS film and LUMO cuts): each gets its own fixed title and a thumbnail-only test.
2. **Description.** Use `#description-textarea #textbox`, set with a synthetic paste: `ClipboardEvent('paste')` carrying a `DataTransfer` with `text/plain`. Never `innerText`: it can strip every newline. Read it back: the first line is right, and the newline count matches the captions file. The description is the captions-file block for the long form, starting with `{{DESCRIPTION_FIRST_LINE}}` if the language has one, then the parallel-passages line, `{{TAGLINE}}` and the credits. Remove any Watch link line from the captions block: the scene link goes in the pinned comment.
3. **Title.** With no A/B test, use `#title-textarea #textbox`. The first plain `#textbox` on the page IS the title: an unscoped selector has overwritten titles before.
4. **Audience and disclosures.** Set:
   - Not made for kids: `VIDEO_MADE_FOR_KIDS_NOT_MFK`.
   - Then open "Show more" (`#toggle-button`).
   - Paid promotion No: `VIDEO_PAID_PRODUCT_PLACEMENT_NO`.
   - Altered or synthetic content No: `VIDEO_HAS_ALTERED_CONTENT_NO`.
   - No age restriction.
5. **Tags.** Type them as real keystrokes into `ytcp-free-text-chip-bar #text-input`: a comma list ending with a comma. Inserted text does not form chips. Delete any stray chips. Use the captions file's tags plus `{{REQUIRED_TAGS}}`.
6. **Language and category.** Set `{{LANGUAGE}}` and `{{CATEGORY}}`.
7. **Playlist.** Add `{{PLAYLIST}}` via `ytcp-video-metadata-playlists`, then Done. If clicking the checkbox by reference doesn't hold, click it by its coordinates and check again. Long forms only.
8. **Save** (`ytcp-button#save`).
9. **Subtitles.** Open Subtitles → Upload file (without timing). Upload the .srt straight into `input#captions-file-loader`; don't press Continue. Then open `studio.youtube.com/video/<id>/translations` → Edit → **Publish**. "Done" can leave the subtitles as a draft, and that happened on two long forms. Read back: the row says Published.
10. **End screen.** 20 s, which is the maximum: Subscribe + the playlist. "Import from latest video" usually gives exactly that. If the silent tail after the prayer is longer than 20 s, tell whoever renders the video.
11. **Cards.** Add two cards:
    - a channel card at 0:00: `{{CARD_CHANNEL_TEXT}}`;
    - a playlist card where the prayer ends, which is the end time of the last .srt cue: `{{CARD_PLAYLIST_TEXT}}`.

    In each card's time field: triple-click, type `M:SS:00`, then Save.

12. **Schedule.** Next ×3, then Visibility → Schedule (`#second-container-expand-button`). Pick the date in the picker. If the picker lacks the day, triple-click its text field, type `Nov 30, 2026` and press Enter. Pick the time from the LIST, because typing a time does not work there. Match the item text after normalising the spaces: Studio uses narrow and non-breaking spaces, so match `/^1:00\s*PM$/`. Then press Schedule. If the click is ignored while checks are running, click again. Read back the share dialog: the date, the time and the link.

Possible messages:

- "Still checking your content": when scheduling, the Got it dialog still saves. When publishing right away, go back and wait for "Checks complete" first.
- "Claimed content found" (the usual film notice): it does not block scheduling. Note it in the report.
- An A/B test shows "Ineligible" while the video is private or scheduled. Check after it goes live that the test started.

**Never edit the title or thumbnail while Test & compare runs.** Studio deletes the test and its data. To end a test early, ask the person first, saying the data will be lost.

## Shorts

Do everything inside the upload dialog (`ytcp-uploads-dialog`). Open each draft through its row's "Edit draft"; if a click by JS fails, click it by coordinates. Editing on the edit page and in the dialog at the same time loads stale data: one stray click there set "made for kids".

0. **Check for an existing copy.** Before filling anything, search the channel's content for a Short with the same file or title that is already live or scheduled. If one exists, stop and tell the person.
1. **Title.** From the captions file, then ` | <passage>`. Mix question titles and statement titles across the story's Shorts.
2. **Description.** The chosen caption, a blank line, `#Shorts` and the hashtags, a blank line, then the credits.
3. **Settings.** Tags, language, not for kids, altered content No. **No playlist.** No test, cards, end screen or pinned comment.
4. **Schedule.** Use the slot from the calendar.
5. **Related video** = this story's long form. Open `/video/<id>/edit`. JS-click `#linked-video-editor-link`, or the `ytcp-text-dropdown-trigger` whose text says "Related video". Click the `ytcp-entity-card` whose title starts with the long form's title, then Save. Reload and read the trigger text back.

   The picker lists only public videos. While the long form is still scheduled, mark this step PENDING with the long form's go-live time and do it then (`after-live.md`). In 2026 it was missed on 16 Shorts in a row: never drop it.

A Short can show as a draft right after scheduling. Reload before you worry.

## Community posts

Use `youtube.com/@<handle>/posts`; the posts page in Studio errors.

1. For an image, press the Image button FIRST (on an empty composer) so the dropzone opens, then upload into the dropzone's file input (find: "file input inside the image dropzone"), check the thumbnail shows, and only then type the text. Typing first and then pressing Image showed no dropzone and the upload went nowhere (Dec 9). Don't upload twice: two images turn the post into a carousel. For a quiz, fill each answer through `find` references (coordinates move when the question wraps), then mark the correct answer and write the explanation.
2. Arrow next to Post → Schedule post → date → time (e.g. 10:00 AM) → Schedule.
3. Wait about 5 s before you navigate away: a post was lost by leaving at once. Read it back in the Scheduled tab (`ytd-backstage-post-thread-renderer`).

## Things that look broken but aren't

- **"Leave site?" dialogs** after uploads block navigation, even with force. Work in another tab, or ask the person to click Leave. Closing the dialog with its X keeps the draft.
- **Background tabs time out on screenshots.** Read them with page text or JS instead, or bring the tab to the front.
- **JS results with URLs or ids in them can come back blocked.** Return booleans or short strings instead.
- **Long JS polls (45 s or more) freeze the tab.** Poll in short steps.
