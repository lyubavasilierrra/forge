# Daily Bible Pause team skills

Claude skills that let a language team run the Daily Bible Pause workflow without the story owner's computer. Upload each `.zip` in claude.ai → Customize → Skills → Upload a skill.

Updated 2026-12-21 to match how stories are made now: film-first long forms, three Shorts per story, covers by script.

| Skill                        | Who uses it    | What it covers                                                                                                                                                         |
| ---------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dbp-story-run`              | story sessions | THE checklist: the 13 pieces of every story, what each approval starts, the page as checklist, checks before a video is shown, the end of every reply                  |
| `dbp-script`                 | story owner    | the English master script and every text approved with it (long form, three Shorts, community post, titles): shape, writing rules, review on the story page, checklist |
| `dbp-language-adaptation`    | language teams | the frozen-meaning rule, what a team may change, the review flow, Russian rules                                                                                        |
| `dbp-shorts`                 | everyone       | the four kinds of Short (short devotional, film scene, reflection, insight): what each is, its words, how it is built, the checks                                      |
| `dbp-covers`                 | everyone       | the three long-form covers (A story, B question, C paradox) drawn by a script that reproduces the approved Figma looks, in any language                                |
| `daily-bible-pause-captions` | everyone       | captions, titles, descriptions, search rules for long forms and Shorts, credits, pinned comment                                                                        |
| `dbp-publishing`             | story sessions | the story session publishes its own approved pieces: upload hand-off, YouTube and Meta fields, read-back audit, story page and calendar records, after-live steps      |
| `dbp-community`              | language teams | the daily comment and message round: hearts, the Amen reply rotation, drafts for a person to approve                                                                   |

Order of use in a story: `dbp-story-run` (always loaded) → `dbp-script` → `dbp-language-adaptation` → `dbp-covers` and `dbp-shorts` → `daily-bible-pause-captions` → `dbp-publishing` → `dbp-community`.

`dbp-publishing/references/team-setup.md` is a blank form: each team fills in its own channels, times and links after installing, and never shares the filled copy.

Not in these skills yet: the story page and calendar templates (they live in `docs/content-calendar/`), and the voice and render step, which is moving from the owner's machine to Studio.

The workflow these support: https://claude.ai/artifact/X5gwzzJH5W9eGPMNrnZWPp

Rebuild the zips after editing: `cd team-skills && for d in */; do (cd "$d" && zip -qr "../${d%/}.zip" .); done`
