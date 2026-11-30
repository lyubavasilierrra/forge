# Upload hand-off

The browser tool cannot send a large video file to YouTube or Meta; it can only upload small files (covers, .srt, images under about 10 MB). So a person drops each video in, and Claude does everything else. Ask for that once per batch, not once per video.

## Prepare

1. **Stage the files.** Create `{{STAGING_ROOT}}/_upload-<story>/` and hard-link every video into it with `ln <src> <dst>` (no copies, no extra disk space). Number the names in tab order: `1_YouTube_EN_long_<story>.mp4`, `2_YouTube_EN_short-reflection_<story>.mp4`, `3_Meta_reel_<story>.mp4`. Two pieces of one story must never share a file name: YouTube keeps only one of two identically named files dropped together. That includes two versions of one story, such as the JESUS film and LUMO cuts.
2. **Open the tabs.** Open one tab per destination, already on its upload screen:
   - YouTube Studio: switch to the right channel first (`{{YT_SWITCH}}`), then Create → Upload videos. Several Shorts for one channel can share one dialog.
   - Business Suite: one Create reel tab per reel, posting to `{{META_TARGET}}`.

   Set each tab's title to its number (`document.title = "① YouTube EN"`), so the person can match the tabs to the file names.

3. **Mute the tabs.** In every tab you drive, right after each load or reload, mute all `video, audio` elements every 500 ms (`window.__muter = setInterval(...)`). Otherwise previews play aloud in the person's browser.
4. **Point to the files.** Show the folder in the file manager and put the folder path on the clipboard:
   - macOS: `open -R <first file>` and `printf %s "<path>" | LANG=en_US.UTF-8 pbcopy` (the locale keeps the dashes intact);
   - Windows: `explorer /select,<first file>` and `Set-Clipboard "<path>"`.

   Don't drive the file manager with automation scripts: they trigger system permission prompts. Keep the path on the clipboard for the whole run. Captions go in by JS paste events, so they never overwrite it.

## Ask once

Send one short message with only a numbered list, `file name → tab`, plus one line on how Meta works:

> 1. `1_YouTube_EN_long_banquet.mp4` → tab ① (drag into the dialog)
> 2. `3_Meta_reel_banquet.mp4` → tab ③: Add Video → paste the folder path (macOS: ⌘⇧G, ⌘V, Enter; Windows: paste it into the file name box) → pick the file

Business Suite takes no drag-and-drop; its native file picker needs the person.

## Then check every tab yourself

Don't wait for "done". Poll every tab, a few times with short waits, and check each one:

- the file name in the tab matches the tab's channel and language;
- the media is actually attached and uploading;
- on YouTube, the upload reaches 100 % before you switch channels.

If a file landed in the wrong tab or on the wrong channel, leave it there as a private draft and list it for the person to delete. Never delete it yourself. Then ask for that one file again.

If something is blocked (processing, a "Leave site?" dialog, a frozen tab), do the other items first and retry later. Send the person a single line only if it is still blocked after a couple of tries.

## Clean up

When every item is scheduled and read back:

- close the tabs you opened;
- move the staging folder to the trash (never a permanent delete);
- delete the lock file.

Hard links mean the finals in the story folder stay untouched.
