import type { MusicMood } from "./elevenlabs-music"
import { JESUS_FILM_CHAPTERS } from "./jesus-film-catalog"
import type { CommentaryPreference } from "./reflection-corpus"

/**
 * Clip → Bible-passage table for the video-first pipeline.
 *
 * Each JESUS-film chapter is mapped to the Gospel passage it depicts. The
 * pipeline picks an unused chapter, then this table gives the passage that
 * anchors the scripture AND routes the reflection (see reflection-corpus.ts).
 *
 * IMPORTANT: the JESUS film (1979) follows the Gospel of LUKE, so passages are
 * Luke-primary → reflections come from Matthew Henry's Luke commentary. (Ryle's
 * Matthew volume is for future Matthew-based films, e.g. LUMO.)
 *
 * This is a STARTER subset for the end-to-end slice. Expand to all 61 chapters
 * after review — every entry's passage should be checked for accuracy.
 */

export type ChapterPassage = {
  /** JESUS-film chapter index (1..61), keyed to JESUS_FILM_CHAPTERS. */
  index: number
  /** Canonical passage in osis form (matches reflection-corpus routing). */
  osisRef: string
  /** Human reference, e.g. "Luke 8:22-25". */
  reference: string
  /** Suggested music mood; the writer may override per devotional. */
  mood: MusicMood
  /** Theme keywords — used to theme-match a Spurgeon devotional (which is keyed
   *  to its own verses, not this passage). See reflection-corpus selectReflection. */
  themes: string[]
  /** Curated clip window (s) pointing at the scene's MEANINGFUL moment — the
   *  render trims to this instead of a blind head-slice. Omit → whole clip. */
  clipStartSec?: number
  clipLengthSec?: number
  /** Override for `removeInternalGaps`' default 10s dead-air threshold
   *  (subtitle-align.ts). Most silent stretches between lines really are dead
   *  air and should get cut — but some scenes carry the drama VISUALLY with no
   *  dialogue (a storm building, a crowd reacting), and cutting that gap on
   *  the default threshold guts the scene instead of tightening it. Set this
   *  only for a chapter where that's confirmed true; it's a per-video-track
   *  fact (roughly language-independent), not a per-language tuning knob. */
  minGapSec?: number
  /** Ceiling (s) on how much of a qualifying gap survives — see
   *  `GapRemovalOptions.maxGapSec` (subtitle-align.ts). Use when the FULL gap
   *  (kept via a high `minGapSec`) plays too long, but cutting all the way
   *  down to the default tiny bridge would recreate an abrupt jump-cut. */
  maxGapSec?: number
  /** Override for `removeInternalGaps`' default 3s lead-in kept before the
   *  next line resumes — see `GapRemovalOptions.leadingBufferSec`
   *  (subtitle-align.ts). The 3s default exists so a resumed segment doesn't
   *  start mid-word, but on ch5 (The Devil Tempts Jesus) it pulled in 3s of a
   *  SILENT, unrelated shot (Jesus walking, no dialogue) right after the
   *  gap-cut splice — owner: "на 17-й секунде появляется Иисус, а на 18-й уже
   *  змея", read as a broken edit, not a scene. Trim this per chapter when the
   *  footage right before a resumed line is dead filler rather than a lead-in
   *  worth keeping. */
  leadingBufferSec?: number
  /** Ceiling (s) for the CLEAR video card, overriding the 60s default. The
   *  default keeps a scene from dragging, but a longer scene hit it as a raw
   *  cut: ch14's dialogue runs ~74s, so its closing lines fell outside the
   *  card and the film sounded cut off (owner-reported twice). Raise this only
   *  where the scene's own dialogue genuinely needs the room. */
  maxVideoCardSec?: number
  /**
   * Per-chapter override for the grain overlay's tint (a CSS filter).
   *
   * The grain blends in `overlay`, which behaves in OPPOSITE directions
   * depending on the footage: on a bright frame it screens, so a brighter noise
   * modulates MORE; on a dark frame it multiplies, so a brighter noise
   * modulates LESS. Verified on both — raising the noise's brightness made
   * grain finally read on the Good Samaritan's sunlit desert and made it
   * DISAPPEAR on the Sinful Woman's dark interior.
   *
   * So there is no single right tint, and the default stays as the owner
   * approved it (dark interiors). Sunlit chapters opt in here.
   */
  grainFilter?: string
  /** EXPERIMENTAL (owner is reviewing this on ch33 before any rollout).
   *  Split the clip into TWO acts at its longest internal silence and
   *  interleave them with the two halves of the reflection:
   *    video act 1 → reflection on point A → video act 2 → reflection on point B
   *  Each half then comments on what the viewer has JUST seen, instead of one
   *  long text after one long clip. Only takes effect when the point picker
   *  actually chose two points and the clip really contains an act break. */
  splitActs?: boolean
  /** Split this scene into a SERIES of standalone devotionals, one per beat.
   *
   *  Different from `splitActs`, which interleaves two acts inside ONE video.
   *  Owner feedback on that shape: viewers found the back-and-forth harder to
   *  follow than seeing a stretch of story whole. An episode instead gets its
   *  own clip window, its own on-screen verse, and its own reflection, and can
   *  be watched without the others.
   *
   *  The verse is what does the work. The point picker chooses the
   *  commentator's points by what the QUOTED VERSE says, so narrowing the verse
   *  to the beat on screen makes it select that beat's points on its own —
   *  nothing forces its hand. */
  episodes?: ChapterEpisode[]
}

/** One standalone devotional cut from a longer scene. See `episodes`. */
export type ChapterEpisode = {
  /** Shown on screen and handed to the point picker. */
  osisRef: string
  reference: string
  /** This beat's window, in the same coordinates as `clipStartSec`. */
  clipStartSec: number
  clipLengthSec: number
  /** What happens here, for whoever reads this file next. */
  note: string
  /** Read this beat with a named commentator instead of the book's default.
   *  See SelectReflectionInput.commentary for why this is a data decision. */
  commentary?: CommentaryPreference
}

export const JESUS_FILM_PASSAGES: ChapterPassage[] = [
  {
    // "The Shepherds" (Luke 2:8-20), story session Dec 21 2026, long form
    // Dec 25. Subtitle- and whisper-checked (Arclight EN + RU, 2026-12-21):
    // the window opens on the shepherd with his flute (2:46), "Now there were
    // some shepherds" 2:48.9, the angel and the glory 2:53-3:01, "your Savior
    // was born" 3:04-3:16, the shepherds at the manger 3:17-3:27. It ends at
    // 3:29.0: the RU dub starts the next scene's narration ("По прошествии
    // 8 дней", the circumcision) at 3:29.3, and the GNT credit card follows
    // at ~3:35. Both dubs share the clock.
    index: 2,
    osisRef: "Luke.2.8-Luke.2.20",
    reference: "Luke 2:8-20",
    mood: "awe",
    themes: ["savior", "shepherds", "humility", "good news", "joy"],
    clipStartSec: 166,
    clipLengthSec: 43,
    maxVideoCardSec: 44,
  },
  {
    index: 5,
    osisRef: "Luke.4.1-Luke.4.13",
    reference: "Luke 4:1-13",
    mood: "hope",
    themes: ["temptation", "trust", "faith", "obedience", "victory"],
    // Owner rule (established on "Jesus Feeds 5,000"): seed WIDE from the
    // setup, not just the reply — the old 52s start skipped the devil's own
    // offer ("If you are God's Son, order this stone to turn into bread,"
    // 40.6-47.5) and opened on Jesus's ANSWER only. `removeInternalGaps`
    // auto-trims any dead air this seed picks up per language.
    clipStartSec: 40,
    clipLengthSec: 58,
    // The dead-air gap after "man shall not live by bread alone" (58.0s) to
    // the next line (71.3s) qualifies for the default 10s cut, and the
    // default 3s leadingBufferSec pulled in a silent shot of Jesus walking
    // with no dialogue — owner-reported as a flash of Jesus immediately
    // followed by the film's own cutaway to a snake, reading as a broken
    // splice. 0.5s starts the resumed segment right on "Then the devil took
    // Him up," skipping the silent filler instead of splicing it in first.
    leadingBufferSec: 0.5,
  }, // The Devil Tempts Jesus. Opens on the devil's offer (40.6s), through Jesus "It is written, man shall not live by bread alone," the kingdoms offer, ends on "him only shall you serve" (~98s). (whisper-verified)
  {
    index: 7,
    // The film puts this parable SEVENTH, between Luke 4 and Luke 5, so its
    // chapter number says nothing about where the text sits. `osisRef` follows
    // the TEXT, which is what commentary routing keys on — the same trap that
    // sent ch21 and ch31 to the wrong Ryle section.
    osisRef: "Luke.18.9-Luke.18.14",
    reference: "Luke 18:9-14",
    mood: "hope",
    themes: ["humility", "prayer", "mercy", "repentance", "self-righteousness"],
    // Subtitle-verified: the chapter is one unbroken parable, 3.3s to 54.2s,
    // with no dead air to cut. The window opens on "Once there were two men who
    // went up to the temple to pray" and closes after the reversal ("he who
    // humbles himself will be exalted"), which is the whole point of the scene.
    clipStartSec: 3,
    // Widened from 52s on 2026-09-18: the card's seam ceiling cut the closing
    // line mid-sentence ("and he who humbles himself" | "will be exalted"),
    // which is the verdict the whole parable turns on. The chapter runs 62.1s,
    // so this leaves margin for the dissolve to play over.
    clipLengthSec: 58,
  }, // Parable of the Pharisee and the Tax Collector. Both prayers, then the verdict (~54s). (subtitle-verified)
  {
    index: 14,
    osisRef: "Luke.7.36-Luke.7.50",
    reference: "Luke 7:36-50",
    mood: "hope",
    themes: ["forgiveness", "grace", "love", "mercy", "repentance"],
    // Owner rule: seed WIDE. The old 91.5s start opened on the APPLICATION
    // ("You see this woman?") and skipped the actual parable Jesus tells
    // (the two debtors, 68-91s) and Simon's silent doubt that provokes it
    // (56.1s). The old end (131.5s) also cut the scene's own resolution,
    // "Your faith has saved you. Go in peace." (146.8-149.7s).
    // `removeInternalGaps` trims the ~12s dead gap around 129-142s.
    clipStartSec: 56,
    clipLengthSec: 94,
    // The dinner scene's dialogue runs ~74s on screen at 1.2x; the 60s default
    // left its last ~12s (Jesus' closing words to Simon) out of the card.
    maxVideoCardSec: 78,
  }, // Sinful Woman Forgiven. Opens on Simon's doubt (56.1s) → the parable of the two debtors → "You see this woman" → ends on "Your faith has saved you. Go in peace." (~150s). (whisper-verified)
  {
    index: 17,
    osisRef: "Luke.8.4-Luke.8.15",
    reference: "Luke 8:4-15",
    mood: "hope",
    themes: ["word", "listening", "perseverance", "fruit", "heart"],
    // Subtitle-verified. This chapter is TWO scenes: the parable told (2.4-54.4s)
    // and Jesus explaining it (62.8-129.4s). Both together run 106s on screen at
    // 1.2x — far past what a video card should hold — and the gaps between them
    // are all under the 10s floor `removeInternalGaps` needs, so nothing would
    // be trimmed automatically. So the window takes the PARABLE, ending on "so
    // that they may look but not see, and listen but not understand": the
    // reflection is where the meaning belongs anyway.
    clipStartSec: 2,
    clipLengthSec: 53,
  }, // Parable of the Sower. The four soils, then the disciples' question (~55s). Explanation (74-129s) deliberately left out. (subtitle-verified)
  {
    index: 18,
    osisRef: "Luke.8.16-Luke.8.18",
    reference: "Luke 8:16-18",
    mood: "hope",
    themes: ["light", "hearing", "obedience", "truth", "witness"],
    // Subtitle-verified: the lamp teaching runs 5.4s to 33.3s, 28s end to end,
    // and the chapter then moves to a DIFFERENT passage (his mother and
    // brothers, Luke 8:19-21, from 33.4s) — so the window stops at 33.4s even
    // though the chapter keeps going, or the commentary would route there.
    // Owner rule: a scene this short is shown at natural speed, no `videoSpeed`.
    clipStartSec: 5,
    clipLengthSec: 28.5,
  }, // Parable of the Lamp. Nothing hidden stays hidden, then "be careful how you listen" (~33s). Stops before the mother-and-brothers scene. (subtitle-verified)
  {
    index: 19,
    osisRef: "Luke.8.22-Luke.8.25",
    reference: "Luke 8:22-25",
    mood: "peace",
    themes: ["storm", "fear", "peace", "trust", "faith"],
    // Owner rule: seed WIDE — include the narrated setup ("One day Jesus got
    // into a boat with His disciples... let us go to the other side," 2.1s)
    // instead of opening cold on the panic.
    clipStartSec: 2,
    clipLengthSec: 106,
    // The ~38s gap between "he fell asleep" (16.96s) and "Master! Master!"
    // (55.23s) is NOT dead air — it's the storm actually rising, shown
    // silently. At the default 10s threshold, `removeInternalGaps` cut that
    // down to a ~4.5s bridge, so the edited clip jump-cut straight from a calm
    // sea to the disciples already screaming (owner feedback: "он начался и
    // не успев развиться, ученики уже закричали"). The ~22s gap after the cry
    // (69.5s → 91.19s — Jesus rebuking the storm and it going calm) is real
    // content too.
    // First fix (minGapSec: 45) kept BOTH gaps in full — but that then ran
    // too long (owner: "я осознала, что шторм слишком длинный"). `maxGapSec`
    // caps each qualifying gap at 15s of kept buildup instead of all-or-
    // nothing: enough to feel the storm rising / the calm settling, without
    // either the abrupt old jump-cut or the full ~38s/~22s of silence.
    maxGapSec: 15,
  }, // Jesus Calms the Storm — "let us go to the other side" → storm/panic → disciples' cry → rebuke → calm → "where is your faith?"
  {
    index: 21,
    // Tightened from 9:10-17: verses 10-11 (apostles' return, Herod's guilty
    // conscience) aren't part of THIS scene and, worse, fall inside Ryle's
    // PRECEDING section ("The Apostles Return, Luke 9:7-11") — so the old
    // start point made Ryle-Luke routing pick that section instead of "Jesus
    // Feeds the Five Thousand, Luke 9:12-17". 9:12 is where the feeding itself
    // (and the clip, whisper-verified below) actually begins.
    osisRef: "Luke.9.12-Luke.9.17",
    reference: "Luke 9:12-17",
    mood: "peace",
    themes: ["provision", "compassion", "thanksgiving", "trust", "need"],
    // Owner rule (the scene this rule was ESTABLISHED on): the old 94s start
    // opened on the blessing and skipped the entire setup — Peter's request
    // ("Master, send the people away... so they can find food," 47.5s) and
    // the "you yourselves give them something to eat" exchange (74.2s).
    // Verified end-to-end (RU + EN dubs) with `removeInternalGaps`: cuts the
    // two real dead-air gaps (10.9s, 15.0s) around a 6.2s gap that stays
    // (< the 10s floor), landing at ~48-50s on-screen either language. Ends
    // right after "It's a miracle! Unbelievable!" (~114s).
    clipStartSec: 47,
    clipLengthSec: 67,
  }, // Jesus Feeds 5,000. Opens on Peter's request (47.5s) → "you give them to eat" → the blessing → the miracle → "It's a miracle! Unbelievable!" (~114s). (whisper-verified, RU+EN)
  {
    index: 22,
    // The chapter shows Luke 9:18-22 only (the cross-bearing sayings, 9:23-27,
    // are not in it), so the passage stops at 9:22: Ryle's "Peter's
    // confession" section, and nothing the viewer never sees.
    osisRef: "Luke.9.18-Luke.9.22",
    reference: "Luke 9:18-22",
    mood: "hope",
    themes: ["identity", "faith", "confession", "suffering", "messiah"],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-10-27).
    // Jesus prays alone by the lake from 0s with the disciples sitting behind
    // him (Luke 9:18 "praying in private"); seeded at 10s, a few seconds of
    // prayer before he turns to them (~11s). First line "Who do the crowds
    // say I am?" 21.8s; the 7.8s pause before Peter's "You are God's
    // Messiah" (39.4-47.2s) stays (under the 10s gap floor) and is the
    // scene's beat. "Raised to life" ends 66.7s; the disciples walk off and
    // the card ends at 71s, before the credits (~75s). The RU dub keeps the
    // same clock (its track matches to 0.02s).
    clipStartSec: 10,
    clipLengthSec: 61,
    maxVideoCardSec: 62,
  }, // Peter Declares Jesus to be the Christ. Jesus prays alone → "Who do the crowds say I am?" → "Who do you say I am?" → the pause → "You are God's Messiah" → "tell no one" → suffer, be killed, raised on the third day → they walk on (~71s). (subtitle-verified)
  {
    index: 23,
    // The chapter ends on the voice ("Listen to Him", ~96s) with Jesus and
    // the three still in the cloud, so the passage stops at 9:35: 9:36 ("Jesus
    // was found alone", the silence afterwards) is not on screen. Moses and
    // Elijah fade away before Peter speaks.
    osisRef: "Luke.9.28-Luke.9.35",
    reference: "Luke 9:28-35",
    mood: "awe",
    themes: ["glory", "listen", "voice", "presence", "son"],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-11-02).
    // Picture fades in on the hillside by 3s; first line 4.6s. The two long
    // wordless stretches are the scene, not dead air: Jesus walks apart and
    // covers his head (15-26.8s) and the disciples sleep, wake and see the
    // glory (49.4-68.9s, Luke 9:32), so minGapSec keeps both. The voice ends
    // ~96.3s; the picture holds in the cloud to ~97.7s, then black and the
    // credits. The RU dub keeps the same clock.
    clipStartSec: 3,
    clipLengthSec: 94.5,
    minGapSec: 25,
    maxVideoCardSec: 96,
  }, // The Transfiguration. Up the hill → Jesus prays, his face and clothes change → Moses and Elijah: "You will fulfill God's purpose. You will die in Jerusalem." → the disciples wake → "Master, how good it is that we are here. We will make three tents" → the cloud → "This is My Son, the Chosen One. Listen to Him" (~97s). (subtitle- and frame-verified)
  {
    index: 25,
    // The chapter is Luke 11:1-4 only. The friend at midnight (11:5-8) is not
    // in the film, and "Ask, seek, knock" (11:9-13) opens chapter 26, so the
    // passage stops at 11:4: Ryle's "Jesus' Teaching on Prayer" section.
    osisRef: "Luke.11.1-Luke.11.4",
    reference: "Luke 11:1-4",
    mood: "peace",
    themes: ["prayer", "father", "forgiveness", "kingdom", "daily bread"],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-10-30).
    // Fade in until the first cut at 4.4s; from there Jesus stands praying
    // apart while the disciples sit by the stream (Luke 11:1 "while Jesus
    // was praying"). "Teach us to pray" 14.0s; the prayer ends on "deliver us
    // from evil" 43.5s; Jesus walks back to the group and the picture holds
    // to ~49s, then silence and the end card. The RU dub keeps the same
    // clock (its track matches to 0.02s).
    clipStartSec: 4,
    clipLengthSec: 44,
    maxVideoCardSec: 45,
  }, // The Lord's Prayer. Jesus prays apart by the stream → "Teach us to pray, just as John taught his disciples" → "Our Father in heaven" … "deliver us from evil" → he rejoins them (~48s). (subtitle-verified)
  {
    index: 26,
    // The passage is the whole of Ryle's section, Luke 11:5-13 ("Friend at
    // Midnight", Lyuba's calendar), but the film shows only 11:9-13: the
    // friend at midnight (11:5-8) is not in it, so the script tells the
    // parable in words and the card never claims to show it. The chapter
    // then goes on to "take no thought for your life" (Luke 12:22-31),
    // which the card leaves out.
    osisRef: "Luke.11.5-Luke.11.13",
    reference: "Luke 11:5-13",
    mood: "hope",
    themes: ["prayer", "asking", "persistence", "father", "holy spirit"],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-11-06).
    // Jesus walks with the disciples through the woods and across a stream
    // from 0s, talking as he goes; "Ask, and you will receive" from ~1.1s
    // (audio). A laugh at ~26.5s (Arclight cue "(laughing)") before "Would
    // any of you who are fathers"; "to those who ask Him" ends ~49.3s in
    // both dubs, and "I tell you this" (12:22) starts ~51.0s, so the card
    // ends at 50.5s. The RU dub keeps the same clock.
    clipStartSec: 0,
    clipLengthSec: 50.5,
    maxVideoCardSec: 51,
  }, // Ask, Seek, Knock. Walking through the woods and a stream → "Ask, and you will receive; seek … knock" → "a snake when he asks for a fish, a scorpion when he asks for an egg" → "How much more will the Heavenly Father give the Holy Spirit to those who ask Him" (~50s). (subtitle- and frame-verified)
  {
    index: 28,
    // The passage is Ryle's whole section, Luke 13:18-21 ("Mustard Seed and
    // Yeast", Lyuba's calendar), but the film shows only 13:18-19: the yeast
    // (13:20-21) is not in it, so the script tells that parable in words and
    // the card never claims to show it (same as Friend at Midnight, ch. 26).
    osisRef: "Luke.13.18-Luke.13.21",
    reference: "Luke 13:18-21",
    mood: "hope",
    themes: [
      "kingdom of god",
      "small beginnings",
      "growth",
      "patience",
      "hidden work",
    ],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-11-18).
    // An old teacher in a white turban walks a dyers' street while Jesus,
    // off screen and then seated among the crowd (~5-9s), asks "What is the
    // kingdom of God like?" (EN 2.4s, RU 1.9s); "nests in its branches" ends
    // ~15.7s in both dubs. At 16.9s a line that is not in Luke ("I'm not sure
    // what He's talking about"), then Jesus' scene with sinners begins and
    // the end card from ~19.6s, so the card ends at 16.5s.
    clipStartSec: 0,
    clipLengthSec: 16.5,
    maxVideoCardSec: 17,
  }, // Mustard Seed. Dyers' street, the old teacher listening → Jesus seated with the crowd → "a grain of mustard seed ... the birds make their nests in its branches" (~15.7s). (subtitle- and frame-verified)
  {
    index: 29,
    // "Jesus Spends Time with Sinners" is NOT the lost sheep: its dialogue is
    // Luke 5:30-32 (Levi's table): "Why do you eat and drink with tax
    // collectors and other sinners?" / "People who are well do not need a
    // doctor" / "I have not come to call respectable people to repent, but
    // sinners" (Arclight EN + RU tracks, 2026-11-26). The parable of the lost
    // sheep is not in the JESUS film at all. Lyuba's calendar pairs this
    // chapter with Luke 15:1-7 ("Lost Sheep"), because Luke 15:2 repeats the
    // same complaint ("This man welcomes sinners and eats with them"): the
    // card shows the complaint, the script tells the parable in words, and
    // nothing on screen may claim the clip is Luke 15 (label it Luke 5:30-32).
    osisRef: "Luke.15.1-Luke.15.7",
    reference: "Luke 15:1-7",
    mood: "hope",
    themes: ["grace", "seeking", "repentance", "joy", "welcome", "lost"],
    // Subtitle- and frame-verified: a street meal, religious men in white
    // standing at the back, Jesus seated among the guests beside a woman in a
    // coin headdress. The question from 0.75s, "but sinners" ends 17.86s (RU
    // «а грешников к покаянию» 17.84s, same clock); the end card (GNT credit,
    // QR) from ~19.6s, so the card ends at 18.8s.
    clipStartSec: 0,
    clipLengthSec: 18.8,
    maxVideoCardSec: 19,
  }, // Jesus with sinners (Luke 5:30-32 dialogue). "Why do you eat and drink with tax collectors and other sinners?" → "People who are well do not need a doctor" → "not ... respectable people ... but sinners" (~17.9s). (subtitle- and frame-verified)
  {
    index: 31,
    // Tightened from 10:25-37: Ryle splits this into two DISTINCT sections —
    // 10:25-28 is the lawyer's lead-in question ("The Rule of Faith"), 10:29-37
    // is "The parable of the good Samaritan" itself. The old start point made
    // Ryle-Luke routing pick the lead-in section, never the parable. The clip
    // (whisper-verified) already opens mid-parable ("a priest came that way"),
    // so 10:29 loses nothing visually and fixes the reflection's source match.
    osisRef: "Luke.10.29-Luke.10.37",
    reference: "Luke 10:29-37",
    mood: "hope",
    themes: ["mercy", "love", "compassion", "kindness", "neighbour"],
    // Owner rule: seed WIDE. The old 36s start opened on "a priest came that
    // way," skipping the parable's own inciting incident — the man robbed
    // and left half dead (25.0-34.8s) — without which "a priest walked by"
    // has no stakes.
    clipStartSec: 25,
    clipLengthSec: 52,
    // Sunlit desert: the default dark-brown noise vanishes on it. Owner picked
    // this brighter tint from four candidates rendered on this very frame.
    // Owner: the whole frame had gone too orange. The brighter noise that made
    // grain read on this sunlit scene also pushed its warmth, so the tint's
    // saturation comes back down while keeping the lift that made it visible.
    grainFilter: "sepia(1) saturate(2.2) brightness(0.55) hue-rotate(-4deg)",
  }, // Good Samaritan. Opens on the man robbed and left half dead (25.0s) → priest and Levite walk by → the Samaritan stops → ends after "whatever else you spend on him" (~77s, was cut mid-sentence). (whisper-verified)
  {
    index: 32,
    osisRef: "Luke.18.35-Luke.18.43",
    reference: "Luke 18:35-43",
    mood: "hope",
    themes: ["mercy", "faith", "sight", "persistence", "prayer"],
    // Subtitle-verified (Arclight EN track, 2026-10-05): no dialogue until
    // "Hey, what's happening?" at 27.3s; the crowd's "Praise the Lord!" ends
    // 96.5s, then the end card. Seeded wide
    // (owner rule): from 18s the crowd is already coming up the road and
    // Bartimaeus is on screen before he speaks.
    clipStartSec: 18,
    clipLengthSec: 79,
  }, // Healing of Bartimaeus. The crowd passes → "Jesus of Nazareth is passing by" → "Son of David, have mercy on me!" → "What do you want me to do for you?" → "Then see" → the crowd's praise (~96s). (subtitle-verified)
  {
    index: 33,
    osisRef: "Luke.19.1-Luke.19.10",
    reference: "Luke 19:1-10",
    mood: "hope",
    themes: ["grace", "repentance", "salvation", "seeking", "mercy"],
    // Start unchanged (already snaps to the story's opening line, see below).
    // Owner rule: the old 89s END cut the scene's own resolution — "Salvation
    // has come to this house today! ...The Son of Man came to seek and to
    // save the lost" (121.8-131.3s) — which is the exact point of THIS
    // devotional. `removeInternalGaps` cuts the ~21s dead gap after the
    // pledge (90.5→111.3s) while the crowd reacts.
    clipStartSec: 39,
    clipLengthSec: 93,
    // This scene has a textbook act break: Jesus calls Zacchaeus down and the
    // crowd objects (37.9-62.6s), then 16.1s of silent walking to the house,
    // then the pledge and "Salvation has come to this house today" (78.7-
    // 131.3s). Those two acts map exactly onto Ryle's point 3 (Christ's
    // unasked initiative) and point 4 (conversion shows itself) — the pairing
    // the picker already chooses for Luke 19:10. Owner is reviewing this
    // structure here before deciding whether to enable it elsewhere.
    splitActs: true,
    // Owner is trying the SERIES shape here instead: two standalone videos over
    // the same scene, each whole, rather than one video that cuts back and
    // forth. The boundary is the 16.1s of silent walking, so neither episode
    // has to cut across a line of dialogue.
    //
    // Ryle's four points on Luke 19:1-10 divide cleanly between them, two each,
    // and the narrowed verse is what makes the picker find them:
    //   ep 1 · vv3-4 ("he ran ahead and climbed") → points 1 and 2 — no one is
    //          beyond grace, and how small the things are that a life turns on
    //   ep 2 · vv8-10 (the pledge, "salvation has come") → points 3 and 4 —
    //          Christ moves first unasked, and conversion shows itself
    episodes: [
      {
        // Must reach v5. The window plays through Jesus stopping and calling
        // Zacchaeus down, and that call is the hinge the reflection turns on —
        // with vv3-4 alone the coherence critic correctly blocked the run: the
        // verse on screen showed a man climbing a tree while the voice talked
        // about being called down from it.
        osisRef: "Luke.19.3-Luke.19.5",
        reference: "Luke 19:3-5",
        clipStartSec: 39,
        clipLengthSec: 30,
        note:
          "Zacchaeus wants to see Jesus, runs ahead, climbs the tree; Jesus " +
          "stops, looks up and calls him down, the crowd objects. It ENDS " +
          "there, on the invitation. Zacchaeus's pledge and Jesus's 'today " +
          "salvation has come to this house' are both in the next episode, so " +
          "the outcome of his conversion is off screen here.",
        // Owner's reading, and Henry is the commentator who states it: the
        // climb was not a small thing but a costly one. "He forgot his
        // gravity, as chief of the publicans, and ran before, like a boy."
        // Ryle, the default for Luke, calls the same climb mere curiosity and
        // then turns to how we should regard other people's first stirrings —
        // which is what kept pulling this episode away from the viewer.
        commentary: "henry",
      },
      {
        // Narrowed from 8-10. Verse 10 ("the Son of Man came to SEEK and to
        // save") points back at the calling, which is episode 1's footage, and
        // the reflection duly spent its first third re-telling a scene this
        // episode never shows. 8-9 is the pledge and Jesus's answer to it —
        // exactly what is on screen here.
        osisRef: "Luke.19.8-Luke.19.9",
        reference: "Luke 19:8-9",
        clipStartSec: 78.7,
        clipLengthSec: 52.6,
        note:
          "Opens INSIDE the house, on Zacchaeus's pledge: half his goods to " +
          "the poor, fourfold to anyone he defrauded. Then Jesus's answer, " +
          "'today salvation has come to this house'. The climb, the tree and " +
          "Jesus calling him down are all in the PREVIOUS episode and are not " +
          "on screen here. Raw window; removeInternalGaps cuts the ~21s " +
          "crowd-reaction gap to roughly 32s of content.",
        // Same commentator as episode 1. A two-part series read by two
        // different commentators changes vocabulary and emphasis halfway
        // through, which reads as two unrelated videos rather than one story.
        commentary: "henry",
      },
    ],
  }, // Jesus and Zaccheus. Seed for subtitle alignment: snaps to the story's opening line "In Jericho there was a tax collector named Zaccheus" (en 37.9s / ru 37.1s "И вот некто именем Закхей"), through the pledge, ends on "The Son of Man came to seek and to save the lost" (~131s). Earlier 44s seed snapped to the 2nd sentence "He wanted to see Jesus…" — mid-story, not the intro.
  {
    index: 40,
    osisRef: "Luke.20.9-Luke.20.19",
    reference: "Luke 20:9-19",
    mood: "lament",
    themes: ["rejection", "judgment", "stewardship", "warning", "son"],
    // Subtitle-verified: 7.9s to 102.4s, no dead air. The parable proper ends at
    // 81.1s ("give the vineyard over to other tenants"); the stone saying that
    // follows (82.8-102.4s) is a separate thought and is left out. 74s of window
    // is 62s on screen at 1.2x, a whisker over the 60s default, so the cap is
    // lifted just enough to let the parable finish rather than trimming the
    // owner's verdict off the end.
    clipStartSec: 7.5,
    clipLengthSec: 74,
    maxVideoCardSec: 64,
  }, // Parable of the Vineyard and the Tenants. Three beaten slaves, the son sent and killed, the owner's verdict (~81s). (subtitle-verified)
  {
    index: 45,
    osisRef: "Luke.22.54-Luke.22.62",
    reference: "Luke 22:54-62",
    mood: "lament",
    themes: ["failure", "fear", "repentance", "grace", "restoration"],
    // Subtitle- and frame-verified (Arclight EN + RU tracks, 2026-10-23). The
    // chapter opens on the guards mocking Jesus (4.8-32.1s, Luke 22:63-65 in
    // Luke's order); Peter walks into the courtyard at ~20.5s and watches from
    // behind the crowd, so the card starts there (Luke 22:54 "followed at a
    // distance") with the mocking lines still playing over him. First accuser
    // 33.5s; "the Lord turned and looked" narration 56.9-132.4s; Peter walks
    // out through the arch at ~134.5s, the end card is at 136s. The two silent
    // stretches (41.4-60.1s, 76.4-102.3s: the fire burning down, the hour that
    // passes) are cut by `removeInternalGaps`' default; revisit at the first
    // render. The RU dub keeps the same clock (its track matches to 0.02s).
    clipStartSec: 20.5,
    clipLengthSec: 114.5,
    maxVideoCardSec: 75,
  }, // Peter Disowns Jesus. Peter follows into the courtyard → three accusers by the fire → "I don't know what you're talking about" → the Lord turns and looks → the rooster word remembered → Peter goes out (~134.5s). (subtitle-verified)
  {
    index: 55,
    osisRef: "Luke.23.44-Luke.23.49",
    reference: "Luke 23:44-49",
    mood: "lament",
    themes: ["cross", "sacrifice", "redemption", "sorrow", "forgiveness"],
    // Owner rule: seed WIDE. The old 44s start opened just AFTER "the curtain
    // of the temple was torn right down the middle" (40.3-44.1s), missing
    // that detail entirely. The old 94s end also cut off the centurion's full
    // declaration ("Glory be to God! Certainly this was a righteous Man,"
    // ends 96.1s). `removeInternalGaps` cuts the ~18s gap (44.1→62.2s) while
    // the darkness/silence holds, before Jesus's fragmented dying words.
    clipStartSec: 40,
    clipLengthSec: 57,
  }, // Death of Jesus — the temple curtain tears → "Father, into Your hands I commit My Spirit" → the centurion's declaration (~96s)
  {
    index: 59,
    osisRef: "Luke.24.36-Luke.24.49",
    reference: "Luke 24:36-49",
    mood: "awe",
    themes: ["resurrection", "hope", "joy", "peace", "victory"],
    clipStartSec: 30,
    clipLengthSec: 36,
  }, // Resurrected Jesus Appears. Opens on "Peace be with you" (~30s), shows his hands "it is I myself", ends on "these are the very things I spoke to you about" (~66s). (whisper-verified; was starting after "peace be with you" and cutting the commission mid-sentence)
]

const BY_INDEX = new Map(JESUS_FILM_PASSAGES.map((p) => [p.index, p]))

export function passageForChapter(
  index: number,
  episode?: number,
): ChapterPassage | null {
  const passage = BY_INDEX.get(index) ?? null
  if (!passage || episode === undefined) return passage
  // The RENDER re-reads this table by chapter index, so without the episode it
  // silently gets the whole scene's window — the clip card ran the full story
  // and the blurred background played episode 2's ending behind episode 1's
  // text. Generation narrowed correctly; only the render was blind to it.
  const beat = passage.episodes?.[episode - 1]
  if (!beat) return passage
  return {
    ...passage,
    osisRef: beat.osisRef,
    reference: beat.reference,
    clipStartSec: beat.clipStartSec,
    clipLengthSec: beat.clipLengthSec,
    splitActs: false,
  }
}

export type ChapterWithPassage = ChapterPassage & {
  id: string
  title: string
  /** Set only for an episode: what this beat actually shows. The point picker
   *  needs it, because a scene title alone ("Jesus and Zaccheus") describes the
   *  whole story and would let it choose a point whose events the viewer of
   *  THIS episode never sees. */
  episodeNote?: string
  /** Commentator override carried up from the episode. */
  commentary?: CommentaryPreference
}

/**
 * Join a passage entry with its catalog chapter (title + Arclight id).
 *
 * With `episode` (1-based), the chapter is narrowed to that beat: its window,
 * its verse range. Everything downstream — verse selection, point picking,
 * subtitle alignment, the clip trim — then works on the narrowed entry without
 * knowing episodes exist, which is why this is the only place that changes.
 * `splitActs` is dropped for an episode: an episode IS one act, so leaving it
 * on would ask the renderer to cut a single beat in half again.
 */
export function chapterWithPassage(
  index: number,
  episode?: number,
): ChapterWithPassage | null {
  const passage = BY_INDEX.get(index)
  const chapter = JESUS_FILM_CHAPTERS[index - 1]
  if (!passage || !chapter || chapter.index !== index) return null
  const base = { ...passage, id: chapter.id, title: chapter.title }
  if (episode === undefined) return base
  const beat = passage.episodes?.[episode - 1]
  if (!beat) {
    throw new Error(
      `chapter ${index} has no episode ${episode}` +
        (passage.episodes
          ? ` (it has ${passage.episodes.length})`
          : " (no episodes defined)"),
    )
  }
  return {
    ...base,
    osisRef: beat.osisRef,
    reference: beat.reference,
    clipStartSec: beat.clipStartSec,
    clipLengthSec: beat.clipLengthSec,
    splitActs: false,
    episodeNote: beat.note,
    ...(beat.commentary ? { commentary: beat.commentary } : {}),
  }
}

/** The chapters that currently have a passage mapping (the pipeline's pool). */
export function mappedChapterIndices(): number[] {
  return JESUS_FILM_PASSAGES.map((p) => p.index)
}
