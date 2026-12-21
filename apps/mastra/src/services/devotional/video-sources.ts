/**
 * Films a devotional can be cut from, beyond the JESUS film (owner, 2026-09-25:
 * "we planned to start with the JESUS film and add more later — now we are
 * adding more").
 *
 * The JESUS film's 61 chapters keep their own table (`jesus-film-passages.ts`)
 * because the generator picks a passage BY chapter. A source here is different:
 * it names one scene of another film together with everything the render needs
 * to play it — the Arclight id, the passage it carries, the window, whose mark
 * goes in the corner, the grade, and where its captions come from.
 *
 * Each source gets a chapter index ABOVE the JESUS film's range. That keeps the
 * cache layout (`devo/cache/ch<index>-seq<n>`) and every index-keyed lookup
 * working unchanged: `passageForChapter` simply finds nothing for 1001, and the
 * render takes the window from here instead.
 */
export type VideoSource = {
  /** Stable handle for `--source=`. */
  key: string
  /** Synthetic chapter index, >= 1000. Also the cache directory's number. */
  index: number
  /** Arclight media-component id. */
  mediaComponentId: string
  /** Human title, used for the output file name and logs. */
  title: string
  film: "lumo"
  passage: { reference: string; osisRef: string }
  /** The scene inside the component, in seconds. */
  window: { startSec: number; lengthSec: number }
  /** A dub that reads the same scene on a different clock (the Russian
   *  narrator of LUMO Luke 17 starts 2.5 s earlier than the English). */
  windowByLang?: Partial<
    Record<"ru" | "es", { startSec: number; lengthSec: number }>
  >
  /**
   * Ceiling on the film card, seconds on screen. The default (60) is sized for
   * the JESUS film's short scenes; a whole parable is longer, and the owner
   * asked for all of it (2026-09-25: "show the whole parable, cut the pauses,
   * speed it up a little").
   */
  maxVideoCardSec?: number
  /**
   * Seconds of held last frame (and silence) added after the segment, for a
   * scene that ends the segment with no footage left for the card's tail and
   * fade (owner, 2026-10-14: the widow's last word was faded out).
   */
  endPadSec?: number
  /**
   * Playback speed of the film card. LUMO is shot at a natural pace; the
   * JESUS film's 1.12 made its actors look jerky (owner, 2026-09-30), so
   * LUMO plays at 1.05. `--video-speed` still wins.
   */
  videoSpeed?: number
  /**
   * How the film's own captions are shown. LUMO reads the Bible word for word
   * over its pictures, so its narration is set as scrolling, numbered Scripture
   * (owner, 2026-09-30). Every other film keeps the typewriter reveal (a
   * letter lands gold, then turns white). `--film-caption-style` still wins.
   */
  filmCaptionStyle?: "scroll"
  /** Mark drawn in the top-left while the clip plays. */
  filmMark: "lumo"
  /** LUMO's own photography needs no grade at all (owner). */
  style: "clean" | "restored"
  /**
   * Where the clip's captions come from. LUMO has no subtitle track in the
   * Arclight API, but its narration is Scripture read word for word — so the
   * cue file is made ONCE (whisper timings, BSB words) and checked in beside
   * this table, then reused by every render.
   */
  captions:
    | { kind: "none" }
    | {
        kind: "file"
        /** The English cue file. */
        path: string
        /** Cue files for other languages' dubs, e.g. the Spanish (21028). */
        byLang?: Partial<Record<"ru" | "es", string>>
      }
}

const SOURCES: VideoSource[] = [
  {
    key: "lumo-matt-20",
    index: 1001,
    mediaComponentId: "6_GOMatt2515",
    title: "The Workers in the Vineyard",
    film: "lumo",
    passage: { reference: "Matthew 20:1-16", osisRef: "Matt.20.1-Matt.20.16" },
    // The parable's last line ("So the last will be first…") ends at 147.0s
    // and the road to Jerusalem starts speaking at 151s — both read off the
    // whisper transcript, not guessed from pictures (the first cut, 155s, let
    // "Now Jesus was going up to Jerusalem" into the card).
    window: { startSec: 0, lengthSec: 149 },
    // 141s kept after the dead air is cut: ×1.12 → ~126s on screen, ×1.05
    // (the LUMO speed since 2026-09-30) → ~134s.
    maxVideoCardSec: 145,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: { kind: "file", path: "video-sources/lumo-matt-20.en.vtt" },
  },
  {
    // The Prodigal Son, the first run of the message-first path (feat-572).
    // The segment opens on 15:11 at 0.0s ("Jesus continued. There was a man
    // who had two sons") and the parable's last line ends at 226.4s; the
    // unjust manager starts speaking at 230.0s (whisper transcript,
    // 2026-09-29). Captions: the narration as spoken (NIV), whisper timings.
    key: "lumo-luke-15",
    index: 1002,
    mediaComponentId: "6_GOLuke2616",
    title: "The Prodigal Son",
    film: "lumo",
    passage: { reference: "Luke 15:11-32", osisRef: "Luke.15.11-Luke.15.32" },
    window: { startSec: 0, lengthSec: 228 },
    // ×1.05 (not 1.12) keeps the whole parable ~213s on screen plus the tail.
    maxVideoCardSec: 232,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-15.en.vtt",
      // The Latin American dub reads the NVI word for word (whisper small,
      // corrected against the NVI text, 2026-09-30).
      byLang: {
        es: "video-sources/lumo-luke-15.es.vtt",
        // The Russian dub (3934) reads a modern Russian translation; parable
        // 0.8s to 220.1s, the next story speaks at 223.6s (2026-10-08).
        ru: "video-sources/lumo-luke-15.ru.vtt",
      },
    },
  },
  {
    // Martha and Mary. The scene follows the Good Samaritan in the same
    // segment: "Go and do likewise" ends, the music runs, and 10:38 starts
    // speaking at 419.1s; the last line ends at 467.3s and the segment (and
    // Luke 10) ends at 471.3s (whisper transcript, 2026-10-01).
    key: "lumo-luke-10",
    index: 1003,
    mediaComponentId: "6_GOLuke2611",
    title: "Martha and Mary",
    film: "lumo",
    passage: { reference: "Luke 10:38-42", osisRef: "Luke.10.38-Luke.10.42" },
    // Seeded wide enough for the Russian dub, whose 10:38 starts at 414.7s
    // (English 419.1s); each language snaps to its own first cue.
    window: { startSec: 412, lengthSec: 57 },
    // ~49s of speech ×1.05 → ~47s on screen, plus the closing hold.
    maxVideoCardSec: 52,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-10.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-10.ru.vtt" },
    },
  },
  {
    key: "lumo-luke-18",
    index: 1004,
    mediaComponentId: "6_GOLuke2618",
    title: "Healing of the Blind Man",
    film: "lumo",
    passage: { reference: "Luke 18:35-43", osisRef: "Luke.18.35-Luke.18.43" },
    window: { startSec: 260.6, lengthSec: 76 },
    // ~75s of speech ×1.05 → ~72s on screen, plus the closing hold.
    maxVideoCardSec: 76,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: { kind: "file", path: "video-sources/lumo-luke-18.en.vtt" },
  },
  {
    key: "lumo-luke-17",
    index: 1005,
    mediaComponentId: "6_GOLuke2617",
    title: "Jesus Heals Ten Men with Leprosy",
    film: "lumo",
    passage: { reference: "Luke 17:11-19", osisRef: "Luke.17.11-Luke.17.19" },
    // The narrator's last word ("well") ends at 183.0; after it the segment
    // runs 9 s of landscape into the next scene, which read as a stall.
    window: { startSec: 117.2, lengthSec: 67 },
    // The Russian narrator begins "По пути в Иерусалим" at 114.9 and ends
    // "спасла тебя" at 179.0.
    windowByLang: { ru: { startSec: 114.6, lengthSec: 66 } },
    maxVideoCardSec: 67,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-17.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-17.ru.vtt" },
    },
  },
  {
    // The persistent widow closes the same segment as the ten lepers: 18:1
    // ("Then Jesus told his disciples a parable") starts at 359.05 after 17
    // wordless seconds that follow "the vultures will gather", and "will he
    // find faith on the earth?" ends at 425.65, half a second before the
    // segment does (whisper per speech burst on the isolated dialogue,
    // 2026-10-13).
    key: "lumo-luke-18-widow",
    index: 1006,
    mediaComponentId: "6_GOLuke2617",
    title: "The Persistent Widow",
    film: "lumo",
    passage: { reference: "Luke 18:1-8", osisRef: "Luke.18.1-Luke.18.8" },
    window: { startSec: 358.7, lengthSec: 67.1 },
    // The Russian dub starts 18:1 at 358.3 and ends "веру на земле?" at
    // 424.55, 0.4 s before the segment does.
    windowByLang: { ru: { startSec: 358.0, lengthSec: 66.7 } },
    endPadSec: 3,
    // ~66.6s of speech ×1.05 → ~64s on screen, plus the closing hold.
    maxVideoCardSec: 67,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-18-widow.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-18-widow.ru.vtt" },
    },
  },
  {
    // The paralytic lowered through the roof sits in the middle of the
    // Luke 5 segment: 5:17 ("One day Jesus was teaching") starts at 192.24
    // after "withdrew to lonely places and prayed" ends at 189.5, and "We have
    // seen remarkable things today" ends at 362.3; Levi (5:27) only starts at
    // ~373. The scene keeps long wordless stretches (the roof, the lowering,
    // the man rising), so the card runs close to three minutes (whisper word
    // times, 2026-10-16).
    key: "lumo-luke-5-paralytic",
    index: 1007,
    mediaComponentId: "6_GOLuke2605",
    title: "The Paralytic Lowered Through the Roof",
    film: "lumo",
    passage: { reference: "Luke 5:17-26", osisRef: "Luke.5.17-Luke.5.26" },
    window: { startSec: 191.6, lengthSec: 171.7 },
    // The Russian dub ends «молился» at 189.0, starts «Однажды» at ~191.9
    // and ends «видели мы сегодня» at 362.0.
    windowByLang: { ru: { startSec: 190.6, lengthSec: 172.4 } },
    // ~171.7s ×1.05 → ~164s on screen, plus a breath.
    maxVideoCardSec: 166,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-5-paralytic.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-5-paralytic.ru.vtt" },
    },
  },
  {
    // The great catch opens the Luke 5 segment: 5:1 ("One day as Jesus was
    // standing by the Lake of Gennesaret") starts at 0.7, and "left
    // everything and followed him" ends at 104.3; the leper (5:12) only
    // starts at ~116 (whisper per speech burst, 2026-10-19).
    key: "lumo-luke-5-catch",
    index: 1008,
    mediaComponentId: "6_GOLuke2605",
    title: "The Great Catch of Fish",
    film: "lumo",
    passage: { reference: "Luke 5:1-11", osisRef: "Luke.5.1-Luke.5.11" },
    window: { startSec: 0, lengthSec: 105.5 },
    // The Russian dub ends «пошли за Ним» at 103.95.
    windowByLang: { ru: { startSec: 0, lengthSec: 105.2 } },
    // ~105.5s ×1.05 → ~100.5s on screen, plus a breath.
    maxVideoCardSec: 103,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-5-catch.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-5-catch.ru.vtt" },
    },
  },
  {
    // The rich fool sits early in the Luke 12 segment: 12:13 ("Someone in the
    // crowd said to him") starts at 118.95 after "what you should say" ends at
    // 116.45, and "not rich toward God" ends at 204.0; 12:22 ("Then Jesus said
    // to his disciples") only starts at 206.9. A ~4 s wordless beat follows
    // "demanded from you" (whisper per speech burst, 2026-10-21).
    key: "lumo-luke-12-fool",
    index: 1009,
    mediaComponentId: "6_GOLuke2613",
    title: "The Rich Fool",
    film: "lumo",
    passage: { reference: "Luke 12:13-21", osisRef: "Luke.12.13-Luke.12.21" },
    window: { startSec: 118.6, lengthSec: 86.6 },
    // The Russian dub starts «Кто-то в толпе» at 119.6 and ends «богатство
    // для Бога» at 202.55; «Затем Иисус» only starts at 206.4.
    windowByLang: { ru: { startSec: 119.2, lengthSec: 84.4 } },
    // ~86.6s ×1.05 → ~82.5s on screen, plus a breath.
    maxVideoCardSec: 85,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-12-fool.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-12-fool.ru.vtt" },
    },
  },
  {
    // The woman who touched his cloak sits inside the Jairus story at the
    // start of the Luke 8:40-9:17 segment. The card starts on 8:40 ("Now when
    // Jesus returned", speech from 3.3) so the viewer sees why Jesus is in a
    // hurry: Jairus's daughter is dying. It ends after "Go in peace" (8:48,
    // ends ~90.0); the messenger from Jairus's house (8:49) starts at 93.8
    // (whisper per speech burst, 2026-10-21).
    key: "lumo-luke-8-woman",
    index: 1010,
    mediaComponentId: "6_GOLuke2609",
    title: "The Woman Who Touched His Cloak",
    film: "lumo",
    passage: { reference: "Luke 8:40-48", osisRef: "Luke.8.40-Luke.8.48" },
    window: { startSec: 2.6, lengthSec: 89.0 },
    // The Russian dub starts «Когда Иисус» at 3.15 and ends «Иди с миром» at
    // 91.3; «Иисус ещё не договорил» starts at 91.9. The cue tool placed the
    // last cue at 91.2; it was set by hand from a word-level pass (89.95).
    windowByLang: { ru: { startSec: 2.7, lengthSec: 88.9 } },
    // ~89s ×1.05 → ~85s on screen, plus a breath.
    maxVideoCardSec: 87,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-8-woman.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-8-woman.ru.vtt" },
    },
  },
  {
    key: "lumo-luke-8-jairus",
    index: 1011,
    mediaComponentId: "6_GOLuke2609",
    title: "Jairus's Daughter",
    film: "lumo",
    // The clip is 8:49-56 only: Jairus's plea (8:40-42) is the opening of the
    // lumo-luke-8-woman clip, and the woman's healing sits between the two
    // halves. The script links back to that episode instead of replaying it.
    passage: { reference: "Luke 8:49-56", osisRef: "Luke.8.49-Luke.8.56" },
    // EN «While Jesus was still speaking» starts at 93.75 ("Go in peace" ends
    // the woman clip at 91.6); «what had happened» ends at 205.9 and the next
    // line (9:1) starts at 215.0. 145.5-189.4 is the wordless raising scene.
    window: { startSec: 93.4, lengthSec: 114.0 },
    // RU «Иисус ещё не договорил» starts at 93.75 (the tail of «Иди с миром»
    // ends at 91.95); «что произошло» ends at 206.3, 9:1 starts at 214.9.
    // Cue 15 «Дитя, встань!» was set by hand (whisper missed both words).
    windowByLang: { ru: { startSec: 93.3, lengthSec: 114.5 } },
    // ~114s ×1.05 → ~109s on screen, plus a breath.
    maxVideoCardSec: 111,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-8-jairus.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-8-jairus.ru.vtt" },
    },
  },
  {
    // The Lost Sheep and the Lost Coin. The scene closes segment 2615 (Luke
    // 14:1-15:10): "Whoever has ears to hear" (14:35) ends at 346.1 and 15:1
    // starts speaking at 349.3; "over one sinner who repents" ends at 453.95.
    // The segment runs to 456.4 under a sung line (454.4-456.4) that is not
    // part of the scene, so the window stops before it (whisper per speech
    // burst, 2026-10-26). Cue 13/14 (15:7) were timed by hand from a
    // word-level pass: the burst tool lost "I tell you that".
    key: "lumo-luke-15-lost",
    index: 1012,
    mediaComponentId: "6_GOLuke2615",
    title: "The Lost Sheep and the Lost Coin",
    film: "lumo",
    passage: { reference: "Luke 15:1-10", osisRef: "Luke.15.1-Luke.15.10" },
    window: { startSec: 349.2, lengthSec: 105.4 },
    // RU «Послушать Иисуса» starts at 348.05; «грешнике» ends at 451.75 and
    // the same sung line starts at 452.2.
    windowByLang: { ru: { startSec: 347.6, lengthSec: 104.6 } },
    // ~105s ×1.05 → ~100s on screen, plus a breath.
    maxVideoCardSec: 103,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-15-lost.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-15-lost.ru.vtt" },
    },
  },
  {
    // The Transfiguration sits inside segment 2610 (Luke 9:18-62). EN «About
    // eight days» starts at 123.7 (9:27 «kingdom of God» ends at 112.85, music
    // between); «what they had seen» ends at 219.2 and 9:37 «The next day»
    // starts at 220.5 (speech bursts on the isolated dialogue, 2026-10-28).
    key: "lumo-luke-9-transfiguration",
    index: 1013,
    mediaComponentId: "6_GOLuke2610",
    title: "The Transfiguration",
    film: "lumo",
    passage: { reference: "Luke 9:28-36", osisRef: "Luke.9.28-Luke.9.36" },
    window: { startSec: 123.4, lengthSec: 96.4 },
    // RU «Примерно восемь дней» starts at 123.6; «что видели» ends at 220.1
    // and «На следующий день» starts at 220.95.
    windowByLang: { ru: { startSec: 123.3, lengthSec: 97.3 } },
    // ~97s ×1.05 → ~92s on screen, plus a breath.
    maxVideoCardSec: 94,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-9-transfiguration.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-9-transfiguration.ru.vtt" },
    },
  },
  {
    // The boy with a spirit follows the Transfiguration in segment 2610. EN
    // «The next day» starts at 220.5 («what they had seen» ends at 218.2);
    // «greatness of God» (9:43a) ends at 296.0, crowd sound follows and 9:43b
    // «While everyone was marveling» starts at 316.2. Between 263.4 and 277.3
    // the film plays the healing without words (music), so the card holds a
    // long silent stretch on purpose.
    key: "lumo-luke-9-boy",
    index: 1014,
    mediaComponentId: "6_GOLuke2610",
    title: "The Boy with a Spirit",
    film: "lumo",
    passage: { reference: "Luke 9:37-43", osisRef: "Luke.9.37-Luke.9.43" },
    window: { startSec: 220.3, lengthSec: 76.7 },
    // RU «На следующий день» starts at 220.9; «величием Бога» ends at 295.2.
    windowByLang: { ru: { startSec: 220.7, lengthSec: 76.3 } },
    // ~77s ×1.05 → ~73s on screen, plus a breath.
    maxVideoCardSec: 75,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-9-boy.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-9-boy.ru.vtt" },
    },
  },
  {
    // The cost of following closes segment 2610. EN «As they were walking»
    // starts at 458.55 (9:56 «another village» ends near 454, music between);
    // «kingdom of God» (9:62) ends at 519.35 and the segment ends at 522.3, so
    // the window ends inside the file and needs no endPadSec.
    key: "lumo-luke-9-follow",
    index: 1015,
    mediaComponentId: "6_GOLuke2610",
    title: "Follow Me",
    film: "lumo",
    passage: { reference: "Luke 9:57-62", osisRef: "Luke.9.57-Luke.9.62" },
    window: { startSec: 458.3, lengthSec: 62.4 },
    // RU «Когда они шли» starts at 458.5; «Божьего Царства» ends at 520.35.
    windowByLang: { ru: { startSec: 457.8, lengthSec: 63.5 } },
    // ~63s ×1.05 → ~60s on screen, plus a breath.
    maxVideoCardSec: 62,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-9-follow.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-9-follow.ru.vtt" },
    },
  },
  {
    // "Not one sparrow" sits inside segment 2613 (Luke 12:1-59), right after
    // "proclaimed from the roofs" (12:3). EN "I tell you, my friends" starts
    // at 36.35; "many sparrows" (12:7) ends at 78.05 and 12:8 ("I tell you,
    // whoever publicly acknowledges me") starts at 78.7, so the window ends in
    // that short gap (whisper per speech burst, 2026-11-06).
    key: "lumo-luke-12-sparrows",
    index: 1016,
    mediaComponentId: "6_GOLuke2613",
    title: "Not One Sparrow",
    film: "lumo",
    passage: { reference: "Luke 12:4-7", osisRef: "Luke.12.4-Luke.12.7" },
    window: { startSec: 35.9, lengthSec: 42.45 },
    // RU «Я говорю вам» starts at 33.15 («с крыш» ends at 32.6); «множества
    // воробьёв» ends at 74.5 and «Говорю вам, каждого» starts at 75.35.
    windowByLang: { ru: { startSec: 32.8, lengthSec: 42.2 } },
    // ~42.5s ×1.05 → ~40.5s on screen, plus a breath.
    maxVideoCardSec: 43,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-12-sparrows.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-12-sparrows.ru.vtt" },
    },
  },
  {
    // "Do not worry" follows the rich fool in segment 2613 (Luke 12:1-59):
    // EN "Then Jesus said to his disciples" (12:22) starts at 206.8 after
    // "not rich toward God" ends at 203.7. "There your heart will be also"
    // (12:34) ends ~320.0 and 12:35 ("Be dressed ready for service") starts
    // at 320.5 with no pause, so the window ends in that short dip (whisper
    // per word + RMS, 2026-11-06). A long passage: ~108 s on screen.
    key: "lumo-luke-12-worry",
    index: 1017,
    mediaComponentId: "6_GOLuke2613",
    title: "Do Not Worry",
    film: "lumo",
    passage: { reference: "Luke 12:22-34", osisRef: "Luke.12.22-Luke.12.34" },
    window: { startSec: 206.5, lengthSec: 113.8 },
    // RU «Затем Иисус» starts at 206.4; «там будет и ваше сердце» ends at
    // 318.4 and «Будьте всегда наготове» starts at 320.4.
    windowByLang: { ru: { startSec: 206.1, lengthSec: 113.3 } },
    // ~113.8s ×1.05 → ~108.4s on screen, plus a breath.
    maxVideoCardSec: 111,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-12-worry.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-12-worry.ru.vtt" },
    },
  },
  {
    // "Ready and waiting" follows "Do not worry" in segment 2613 (Luke
    // 12:1-59): EN "Be dressed ready for service" (12:35) starts at 320.55
    // right after "there your heart will be also" (12:34, ends ~317.8);
    // "when you do not expect him" (12:40) ends at 373.7 and Peter's
    // question (12:41) starts at ~381 (whisper per burst, 2026-11-11).
    key: "lumo-luke-12-ready",
    index: 1018,
    mediaComponentId: "6_GOLuke2613",
    title: "Ready and Waiting",
    film: "lumo",
    passage: { reference: "Luke 12:35-40", osisRef: "Luke.12.35-Luke.12.40" },
    window: { startSec: 320.2, lengthSec: 54.4 },
    // RU «Будьте всегда наготове» starts at 320.65; «когда вы Его не ждёте»
    // ends at 373.6.
    windowByLang: { ru: { startSec: 320.2, lengthSec: 54.0 } },
    // ~54.4s ×1.05 → ~51.8s on screen, plus a breath.
    maxVideoCardSec: 54,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-12-ready.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-12-ready.ru.vtt" },
    },
  },
  {
    // The barren fig tree opens segment 2614 (Luke 13:1-35) after the
    // Galileans and the tower of Siloam (13:1-5). EN "Then he told this
    // parable" (13:6) starts at 43.2 after a music gap from 39.7; "then cut
    // it down" (13:9) ends at 77.8, then music until 13:10 at 99. Index 1019:
    // 1018 is left for Ready and Waiting (12:35-40), made in parallel.
    key: "lumo-luke-13-figtree",
    index: 1019,
    mediaComponentId: "6_GOLuke2614",
    title: "The Fig Tree",
    film: "lumo",
    passage: { reference: "Luke 13:6-9", osisRef: "Luke.13.6-Luke.13.9" },
    window: { startSec: 43.0, lengthSec: 35.6 },
    // RU «Затем Иисус рассказал им притчу» starts at 42.95; «тогда ты
    // срубишь его» ends at 81.9 (the dub runs ~4 s longer than EN).
    windowByLang: { ru: { startSec: 42.6, lengthSec: 40.0 } },
    // RU 40.0s ×1.05 → ~38.1s on screen, plus a breath (EN is shorter).
    maxVideoCardSec: 41,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-13-figtree.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-13-figtree.ru.vtt" },
    },
  },
  {
    // Luke 10:1-12 is the opening of segment 6_GOLuke2611 (LUMO Luke 10:1-42):
    // a laugh at 3.0, then "After this the Lord appointed" starts at 4.7;
    // "than for that town" (10:12) ends at 97.1, and "Woe to you, Korazin"
    // (10:13) follows at ~98 with no music gap, so the window ends tight.
    key: "lumo-luke-10-seventytwo",
    index: 1020,
    mediaComponentId: "6_GOLuke2611",
    title: "The Sending of the Seventy-Two",
    film: "lumo",
    // Cut to Luke 10:1-5 (Nov 20, Lyuba: one line of thought, pray, go, stay
    // focused; the dust and Sodom warning of 10:10-12 is left out).
    passage: { reference: "Luke 10:1-5", osisRef: "Luke.10.1-Luke.10.5" },
    // EN "Peace to this house" (10:5) ends at 42.7, "If someone who promotes
    // peace" (10:6) starts at 43.35.
    window: { startSec: 4.3, lengthSec: 38.8 },
    // RU «После этого Господь назначил» starts at 0.7 (the dub drops the EN
    // lead-in); «Мир этому дому» ends at 36.85, «Если в том доме» follows at
    // 37.45. The dub says «семьдесят учеников» (as the Synodal text does),
    // not seventy-two.
    windowByLang: { ru: { startSec: 0.4, lengthSec: 36.8 } },
    // EN 38.8s ×1.05 → ~37s on screen, plus a breath.
    maxVideoCardSec: 39,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-10-seventytwo.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-10-seventytwo.ru.vtt" },
    },
  },
  {
    // Luke 14:7-11 sits inside segment 6_GOLuke2615 (LUMO Luke 14:1-15:10),
    // right after the Sabbath healing (14:1-6). EN "And they had nothing to
    // say" (14:6) ends at 52.35; "When he noticed how the guests picked the
    // places of honor" starts at 54.6; "will be exalted" (14:11) ends at
    // 104.55, then "Then Jesus said to his host" (14:12) at 105.6.
    key: "lumo-luke-14-honor",
    index: 1021,
    mediaComponentId: "6_GOLuke2615",
    title: "The Place of Honor",
    film: "lumo",
    passage: { reference: "Luke 14:7-11", osisRef: "Luke.14.7-Luke.14.11" },
    window: { startSec: 54.3, lengthSec: 50.9 },
    // RU «Иисус заметил, как гости выбирали почётные места» starts at 52.2;
    // «будет возвышен» ends at 107.45, «Затем Иисус сказал хозяину» at 108.2.
    windowByLang: { ru: { startSec: 51.9, lengthSec: 56.0 } },
    // RU 56.0s / 1.05 is ~53.3s on screen (EN ~48.5s), plus a breath.
    maxVideoCardSec: 56,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-14-honor.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-14-honor.ru.vtt" },
    },
  },
  {
    // Luke 1:1-4 (Luke's prologue to Theophilus) opens segment 6_GOLuke2601
    // (LUMO Luke 1:1-56). EN "Many have undertaken" starts at 37.7 after the
    // opening music; "the things you have been taught" (1:4) ends at 74.1, and
    // music runs to "In the time of Herod" (1:5) at ~81.8.
    key: "lumo-luke-1-prologue",
    index: 1024,
    mediaComponentId: "6_GOLuke2601",
    title: "A Doctor Checks the Story",
    film: "lumo",
    passage: { reference: "Luke 1:1-4", osisRef: "Luke.1.1-Luke.1.4" },
    window: { startSec: 37.4, lengthSec: 37.5 },
    // RU «Поскольку уже многие» starts at 37.2; «чему был научен» ends at
    // 63.3, then music to «Во время правления Ирода» at ~85.5.
    windowByLang: { ru: { startSec: 36.9, lengthSec: 27.2 } },
    // EN 37.5s / 1.05 is ~35.7s on screen, plus a breath.
    maxVideoCardSec: 38,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-1-prologue.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-1-prologue.ru.vtt" },
    },
  },
  {
    // Luke 14:15-24 sits inside segment 6_GOLuke2615 (LUMO Luke 14:1-15:10),
    // right after Jesus' words to the host (14:12-14, "resurrection of the
    // righteous" ends ~139.2). EN "When one of those at the table with him"
    // starts at 140.75; "a taste of my banquet" (14:24) ends at 234.75, then
    // music until "Large crowds were traveling with Jesus" (14:25) at 246.4.
    // The film acts the parable out (servants in the fields, the streets).
    // Whisper hears "servants" in 14:17; the cue keeps the NIV "servant".
    key: "lumo-luke-14-banquet",
    index: 1022,
    mediaComponentId: "6_GOLuke2615",
    title: "The Great Banquet",
    film: "lumo",
    passage: { reference: "Luke 14:15-24", osisRef: "Luke.14.15-Luke.14.24" },
    window: { startSec: 140.5, lengthSec: 95.0 },
    // RU «Когда один из обедавших услышал это» starts at 141.05; «никто не
    // попробует моего обеда» ends at 233.2, music until 14:25 at 244.0.
    windowByLang: { ru: { startSec: 140.6, lengthSec: 93.3 } },
    // EN 95.0s / 1.05 is ~90.5s on screen, plus a breath.
    maxVideoCardSec: 93,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-14-banquet.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-14-banquet.ru.vtt" },
    },
  },
  {
    // Luke 1:5-25 follows the prologue (1:1-4) in segment 6_GOLuke2601 (LUMO
    // Luke 1:1-56). EN "In the time of Herod" starts at 85.55 after music;
    // "taken away my disgrace among the people" (1:25) ends at 300.7, then
    // music to "In the sixth month" (1:26) at ~312. Long card (the whole
    // annunciation to Zechariah, ~3.4 min on screen): the silent temple beats
    // (139-149.5, 250-256) are left to removeInternalGaps.
    key: "lumo-luke-1-zechariah",
    index: 1023,
    mediaComponentId: "6_GOLuke2601",
    title: "Zechariah",
    film: "lumo",
    passage: { reference: "Luke 1:5-25", osisRef: "Luke.1.5-Luke.1.25" },
    window: { startSec: 85.3, lengthSec: 216.0 },
    // RU «Во время правления Ирода» starts at 85.7; «позор перед людьми»
    // ends at 300.25, then music to «Когда Елизавета была на шестом месяце».
    windowByLang: { ru: { startSec: 85.4, lengthSec: 215.5 } },
    // EN 216.0s / 1.05 is ~205.7s on screen, plus a breath.
    maxVideoCardSec: 208,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-1-zechariah.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-1-zechariah.ru.vtt" },
    },
  },
  {
    // John Is Born (Luke 1:57-80): the scene opens LUMO segment 2602 (Luke
    // 1:57-2:40). EN "When it was time for Elizabeth" starts at 2.2 after
    // music; "until he appeared publicly to Israel" (1:80) ends at 182.8,
    // then music to "In those days Caesar Augustus" (2:1) at ~188. The
    // whole birth, naming and Zechariah's song (~2.9 min on screen).
    // Index 1027: 1025/1026 are left to Gabriel and Mary / Mary Visits
    // Elizabeth, written in parallel (Dec 10).
    key: "lumo-luke-1-john",
    index: 1027,
    mediaComponentId: "6_GOLuke2602",
    title: "John Is Born",
    film: "lumo",
    passage: { reference: "Luke 1:57-80", osisRef: "Luke.1.57-Luke.1.80" },
    window: { startSec: 0.0, lengthSec: 184.0 },
    // RU «Когда подошло время» starts at 1.5; «открыто явился Израилю» ends
    // at 179.25, then music to «В те дни Цезарь Август».
    windowByLang: { ru: { startSec: 0.0, lengthSec: 180.8 } },
    // EN 184.0s / 1.05 is ~175.2s on screen, plus a breath.
    maxVideoCardSec: 178,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-1-john.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-1-john.ru.vtt" },
    },
  },
  {
    // Luke 1:39-56 closes segment 6_GOLuke2601 (LUMO Luke 1:1-56). EN "At that
    // time Mary got ready" starts at 457.1 after music; "and then returned
    // home" (1:56) ends at 585.1, a breath before the segment's last frames
    // (589.0). Music gaps inside the Magnificat (509.7-514.3, 534.8-538.6,
    // 574.8-580.6) are left to removeInternalGaps. Index 1026 leaves 1025 to
    // Gabriel and Mary (Luke 1:26-38), made in parallel.
    key: "lumo-luke-1-elizabeth",
    index: 1026,
    mediaComponentId: "6_GOLuke2601",
    title: "Mary Visits Elizabeth",
    film: "lumo",
    passage: { reference: "Luke 1:39-56", osisRef: "Luke.1.39-Luke.1.56" },
    // Cut 2026-12-17 (Lyuba: the whole video under 5 min): from the greeting
    // and the leap (1:41, EN 468.9) to "sent the rich away empty" (1:53, EN
    // ends 564.75). The arrival (1:39-40) and 1:54-56 are left out.
    window: { startSec: 468.6, lengthSec: 96.7 },
    // RU «Когда Елизавета услышала приветствие» starts at 469.2; «а богатых
    // отослал ни с чем» ends at 561.45.
    windowByLang: { ru: { startSec: 469.0, lengthSec: 93.4 } },
    // EN 96.7s / 1.05 is ~92s on screen (less after removeInternalGaps).
    maxVideoCardSec: 95,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-1-elizabeth.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-1-elizabeth.ru.vtt" },
    },
  },
  {
    // Simeon (Luke 2:21-35), same LUMO segment as John Is Born (6_GOLuke2602,
    // Luke 1:57-2:40). EN "On the eighth day" (2:21) starts at 387.75 after
    // the shepherds' return; "a sword will pierce your own soul too" (2:35)
    // ends at 513.35, "There was also a prophet, Anna" (2:36) at ~514.4.
    // A music gap 396.8-405.5 (between 2:21 and 2:22) is the film's own.
    // Index 1028; Anna (Luke 2:36-38) is left 1029.
    key: "lumo-luke-2-simeon",
    index: 1028,
    mediaComponentId: "6_GOLuke2602",
    title: "Simeon",
    film: "lumo",
    passage: { reference: "Luke 2:21-35", osisRef: "Luke.2.21-Luke.2.35" },
    window: { startSec: 387.3, lengthSec: 126.4 },
    // RU «На восьмой день» starts at 386.8; «тайные мысли многих людей»
    // ends at 510.75, «Там находилась также пророчица Анна» at ~513.7.
    windowByLang: { ru: { startSec: 386.4, lengthSec: 124.8 } },
    // EN 126.4s / 1.05 is ~120s on screen, plus a breath.
    maxVideoCardSec: 123,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-2-simeon.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-2-simeon.ru.vtt" },
    },
  },
  {
    // Anna (Luke 2:36-38), same LUMO segment as Simeon (6_GOLuke2602). EN
    // "There was also a prophet, Anna" starts at 515.85 (level onset; Simeon's
    // "your own soul too" ends 512.8, the window opens on Mary and Joseph
    // walking, no Simeon on screen); "the redemption of Jerusalem" ends at
    // 549.1, then music to "When Joseph and Mary" (2:39) at ~552.5.
    key: "lumo-luke-2-anna",
    index: 1029,
    mediaComponentId: "6_GOLuke2602",
    title: "Anna",
    film: "lumo",
    passage: { reference: "Luke 2:36-38", osisRef: "Luke.2.36-Luke.2.38" },
    window: { startSec: 515.3, lengthSec: 34.5 },
    // RU «Там находилась также пророчица Анна» starts at 515.2 (level
    // onset); «избавления для Иерусалима» ends at 548.1.
    windowByLang: { ru: { startSec: 514.7, lengthSec: 34.1 } },
    // EN 34.5s / 1.05 is ~33s on screen, plus a breath.
    maxVideoCardSec: 35,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-2-anna.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-2-anna.ru.vtt" },
    },
  },
  {
    // Gabriel and Mary (Luke 1:26-38), same LUMO segment as Zechariah
    // (6_GOLuke2601, Luke 1:1-56). EN "In the sixth month" starts at 312.9
    // after the music that follows 1:25; "Then the angel left her" (1:38)
    // ends at 434.7, then music before 1:39.
    key: "lumo-luke-1-gabriel",
    index: 1025,
    mediaComponentId: "6_GOLuke2601",
    title: "Gabriel and Mary",
    film: "lumo",
    passage: { reference: "Luke 1:26-38", osisRef: "Luke.1.26-Luke.1.38" },
    window: { startSec: 312.6, lengthSec: 122.9 },
    // RU «Когда Елизавета была на шестом месяце» starts at 313.45; «И ангел
    // оставил её» ends at 435.65. RU cue 4 hand-fixed (music, see words.json).
    windowByLang: { ru: { startSec: 313.3, lengthSec: 123.1 } },
    // EN 122.9s / 1.05 is ~117s on screen, plus a breath.
    maxVideoCardSec: 119,
    videoSpeed: 1.05,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-1-gabriel.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-1-gabriel.ru.vtt" },
    },
  },
  {
    // The Great Banquet as ONE vertical short devotional (Lyuba, 2026-12-01,
    // story-session-brief rule 17): only Luke 14:18-20, the three excuses.
    // EN "But they all alike began to make excuses" 171.35 to "so I can't
    // come" 194.7; RU «Но один за другим» 169.1 to «не могу прийти» 191.7.
    // Same cue files as the long form.
    key: "lumo-luke-14-banquet-short",
    // 1098, beside the Fig Tree short, far from the story indices.
    index: 1098,
    mediaComponentId: "6_GOLuke2615",
    title: "The Great Banquet",
    film: "lumo",
    passage: { reference: "Luke 14:18-20", osisRef: "Luke.14.18-Luke.14.20" },
    window: { startSec: 171.1, lengthSec: 24.0 },
    windowByLang: { ru: { startSec: 168.9, lengthSec: 23.2 } },
    maxVideoCardSec: 29,
    videoSpeed: 1.0,
    filmCaptionStyle: "scroll",
    filmMark: "lumo",
    style: "clean",
    captions: {
      kind: "file",
      path: "video-sources/lumo-luke-14-banquet.en.vtt",
      byLang: { ru: "video-sources/lumo-luke-14-banquet.ru.vtt" },
    },
  },
]

const BY_KEY = new Map(SOURCES.map((s) => [s.key, s]))
const BY_INDEX = new Map(SOURCES.map((s) => [s.index, s]))

export function videoSource(key: string): VideoSource | undefined {
  return BY_KEY.get(key)
}

export function videoSourceForIndex(index: number): VideoSource | undefined {
  return BY_INDEX.get(index)
}

export function listVideoSources(): readonly VideoSource[] {
  return SOURCES
}
