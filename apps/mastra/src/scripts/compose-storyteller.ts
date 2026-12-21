#!/usr/bin/env tsx
/**
 * The storyteller path (owner, 2026-09-29) on a LUMO source or a JESUS-film
 * chapter (`--chapter=32`, from 2026-10-05): researcher →
 * code-checked facts → one strong writer → code rules + fact check with one
 * revision. Writes the cached devotional (so render-one-devotional.ts takes it
 * from there), the owner's script sheet and a notes file. Nothing is
 * overwritten: the previous devo.json and review files are kept.
 *
 *   pnpm --filter @forge/mastra exec tsx --env-file=.env.local \
 *     src/scripts/compose-storyteller.ts --source=lumo-luke-15
 *     src/scripts/compose-storyteller.ts --chapter=32
 */
import { existsSync } from "node:fs"
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises"
import { homedir } from "node:os"
import path from "node:path"

import {
  composeStoryteller,
  type StorytellerResult,
} from "../services/devotional/compose-storyteller"
import {
  cacheDirFor,
  saveCachedDevo,
} from "../services/devotional/devotional-cache"
import {
  DEVOTIONAL_VOICES,
  type DevotionalVoiceName,
} from "../services/devotional/elevenlabs-voiceover"
import { EN_LOCALE } from "../services/devotional/devotional-locale"
import { modelFor } from "../services/devotional/devotional-models"
import {
  formatDevotionalScript,
  readSubtitles,
} from "../services/devotional/devotional-script-format"
import { JESUS_FILM_CHAPTERS } from "../services/devotional/jesus-film-catalog"
import { passageForChapter } from "../services/devotional/jesus-film-passages"
import {
  DEVOTIONAL_BIBLE,
  getVerseText,
} from "../services/devotional/bible-text"
import { createDevotionalLlm } from "../services/devotional/llm"
import {
  balanceQuotes,
  selectScriptureForPassage,
} from "../services/devotional/passage-scripture"
import { loadReferenceCorpora } from "../services/devotional/reference-corpus"
import { loadReflectionCorpora } from "../services/devotional/reflection-corpus"
import { repoRoot } from "../services/devotional/repo-root"
import type { RecentEpisode } from "../services/devotional/storyteller-writer"
import {
  arclightMediaInfo,
  parseSubtitles,
} from "../services/devotional/subtitle-align"
import {
  type VideoSource,
  videoSource,
} from "../services/devotional/video-sources"

const arg = (name: string, fallback?: string) =>
  process.argv
    .find((a) => a.startsWith(`--${name}=`))
    ?.split("=")
    .slice(1)
    .join("=") ?? fallback

/** Models (2026-09-29): the writer is the strongest; research and the fact
 *  check a step below; the claim audit and highlights are small jobs. */
const MODELS = {
  writer: "anthropic/claude-fable-5.1",
  research: "anthropic/claude-opus-5.5",
  factCheck: "anthropic/claude-opus-5.5",
  audit: "anthropic/claude-sonnet-5.5",
}

const STORIES: Record<
  string,
  {
    setting?: { reference: string; osis: [string, number, number] }
    terms?: string[]
    ancient?: string[]
    out: string
  }
> = {
  "lumo-luke-15": {
    setting: { reference: "Luke 15:1-3", osis: ["Luke.15", 1, 3] },
    terms: [
      "Inheritance",
      "Heir",
      "Firstborn",
      "Servant",
      "Hired servant",
      "Kiss",
      "Shoe",
      "Robe",
      "Swine",
      "Husk",
    ],
    ancient: ["Sir.33.19-Sir.33.23"],
    out: "Prodigal",
  },
  "lumo-luke-10": {
    // The film runs it straight after the Good Samaritan's "Go and do
    // likewise"; the setting lets the writer use that turn from doing to
    // sitting and listening.
    setting: { reference: "Luke 10:36-37", osis: ["Luke.10", 36, 37] },
    terms: [
      "Martha",
      "Mary, Sister Of Lazarus",
      "Bethany",
      "Hospitality",
      "Guest",
      "Meals",
      "Disciple",
      "Rabbi",
      "Entertain",
    ],
    out: "Martha",
  },
  "lumo-luke-17": {
    // No setting: the verse before (17:7-10) is another parable, not who is
    // listening, and handing it to the writer put it in the script as an
    // aside the viewer never saw (owner, 2026-10-12).
    terms: [
      "Leprosy",
      "Leper, Leprosy",
      "Samaritans",
      "Priest",
      "Galilee",
      "Faith",
      "ON THE JOURNEY TO JERUSALEM - DEPARTURE FROM EPHRAIM BY WAY OF SAMARIA AND GALILEE - HEALING OF TEN LEPERS - PROPHETIC DISCOURSE OF THE COMING KINGDOM - ON DIVORCE: JEWISH VIEWS OF IT - THE BLESSING TO LITTLE CHILDREN",
    ],
    out: "Lepers",
  },
  "lumo-luke-18-widow": {
    // No setting: the verses before (17:22-37, the day of the Son of Man) are
    // in the same film segment but outside the card, so the viewer never sees
    // them (the Lepers rule, owner 2026-10-12).
    terms: [
      "Widows",
      "Widow",
      "Judge",
      "Judges",
      "Adversary",
      "Prayer",
      "Effectual prayer",
      "THE THREE LAST PARABLES OF THE PERÆAN SERIES: THE UNRIGHTEOUS JUDGE - THE SELF-RIGHTEOUS PHARISEE AND THE PUBLICAN - THE UNMERCIFUL SERVANT",
    ],
    out: "Widow",
  },
  "lumo-luke-5-paralytic": {
    // No setting: the leper and "he withdrew to lonely places and prayed"
    // (5:12-16) come just before in the same segment, but the card starts on
    // 5:17, so the viewer never sees them (the Lepers rule, owner 2026-10-12).
    terms: [
      "Palsy",
      "Roof",
      "House",
      "Bed",
      "Couch",
      "Capernaum",
      "Pharisees",
      "Scribes",
      "Blasphemy",
      "Forgiveness of sin",
      "Son of man",
      "THE RETURN TO CAPERNAUM - CONCERNING THE FORGIVENESS OF SINS - THE HEALING OF THE PARALYSED",
    ],
    out: "Paralytic",
  },
  "lumo-luke-5-catch": {
    // No setting: the card starts on 5:1, the first words of the segment.
    terms: [
      "Fish",
      "Fisher",
      "Net",
      "Ship",
      "Gennesaret",
      "Peter",
      "Simon",
      "Zebedee",
      "Sin",
      "BY THE SEA OF GALILEE - THE FINAL CALL OF THE FIRST DISCIPLES, AND THE MIRACULOUS DRAUGHT OF FISHES",
    ],
    out: "Great Catch",
  },
  "lumo-luke-12-fool": {
    // No setting: the card starts on 12:13; the warnings before it (12:1-12)
    // are in the same segment but outside the card, so the viewer never sees
    // them (the Lepers rule, owner 2026-10-12).
    terms: [
      "Barn",
      "Garner",
      "Grain",
      "Harvest",
      "Inheritance",
      "Heir",
      "Birthright",
      "Covetousness",
      "Mammon",
      "THE THREE PARABLES OF WARNING: TO THE INDIVIDUAL, TO THE NATION, AND TO THE THEOCRACY - THE FOOLISH RICH MAN - THE BARREN FIG-TREE - THE GREAT SUPPER.",
    ],
    // The man who says "I have found rest, and now will eat continually of my
    // goods", and knows not what time shall come upon him.
    ancient: ["Sir.11.18-Sir.11.19"],
    out: "Rich Fool",
  },
  "lumo-luke-8-woman": {
    // No setting: the card starts on 8:40, the first words of the segment;
    // Jairus and his dying daughter are inside the card, so the viewer sees
    // why Jesus is in a hurry. The raising itself (8:49-56) is outside it.
    terms: [
      "Jairus",
      "Issue, Running",
      "Flux, Bloody",
      "Hem",
      "Hem Of Garment",
      "Fringe",
      "Garment",
      "Uncleanness",
      "Purification",
      "Physician",
      "Synagogue",
      "THE HEALING OF THE WOMAN - CHRIST'S PERSONAL APPEARANCE - THE RAISING OF JAIRUS' DAUGHTER",
    ],
    out: "Bleeding Woman",
  },
  "lumo-luke-8-jairus": {
    // Setting 8:40-42 although the card starts on 8:49: Jairus's plea and his
    // dying twelve-year-old are the reason "while Jesus was still speaking"
    // lands as it does, and the previous episode (lumo-luke-8-woman) showed
    // them. The opening links back to that episode (owner, 2026-10-22); the
    // writer treats the setting as background the viewer does not see here.
    setting: { reference: "Luke 8:40-42", osis: ["Luke.8", 40, 42] },
    terms: [
      "Jairus",
      "Synagogue",
      "Mourning",
      "Mourn",
      "Lamentation",
      "Minstrel",
      "Flute",
      "Pipe",
      "Funeral",
      "Burial",
      "Daughter",
      "THE HEALING OF THE WOMAN - CHRIST'S PERSONAL APPEARANCE - THE RAISING OF JAIRUS' DAUGHTER",
    ],
    out: "Jairus's Daughter",
  },
  "lumo-luke-15-lost": {
    // No setting: the card starts on 15:1, which is itself the setting (the
    // tax collectors gather, the Pharisees mutter); the salt saying (14:34-35)
    // before it is outside the card.
    terms: [
      "Shepherd",
      "Sheep",
      "Wilderness",
      "Publican",
      "Pharisees",
      "Scribes",
      "Candle",
      "Lamp",
      "Repentance",
      "THE THREE PARABLES OF THE GOSPEL: OF THE RECOVERY OF THE LOST - OF THE LOST SHEEP, THE LOST DRACHM, THE LOST SON.",
    ],
    out: "Lost Sheep",
  },
  "lumo-luke-9-transfiguration": {
    // No setting: "about eight days after Jesus said this" points back to
    // 9:18-27, which the card does not show; the previous episode (Peter's
    // Confession, JESUS film) covered it, so the opening links back instead.
    terms: [
      "Transfiguration, the",
      "Transfiguration, The",
      "Moses",
      "Elijah",
      "Hermon",
      "Tabor",
      "Booth",
      "Booths",
      "Tabernacles, Feast of",
      "Cloud",
      "Exodus",
      "THE TRANSFIGURATION.",
    ],
    out: "Transfiguration",
  },
  "lumo-luke-9-boy": {
    // No setting: "the next day, when they came down from the mountain"
    // points back to the Transfiguration, which the card does not show; the
    // previous episode covered it, so the opening links back instead.
    terms: [
      "Lunatic",
      "Lunatics",
      "Demon",
      "Demoniacs",
      "Possession",
      "Exorcist",
      "Faith",
      "Unbelief",
      "ON THE MORROW OF THE TRANSFIGURATION",
    ],
    out: "Boy with a Spirit",
  },
  "lumo-luke-9-follow": {
    // No setting: the card opens on "as they were walking along the road";
    // the Samaritan village before it (9:51-56) is not shown.
    terms: [
      "Fox",
      "Plough",
      "Agriculture",
      // 9:61-62 echoes Elijah calling Elisha from the plough (1 Kings 19:19-21).
      "Elisha",
      "Burial",
      "Funeral",
      "Mourning",
      "Disciple",
      "Son of man",
      "Kingdom of God",
      "THE JOURNEY TO JERUSALEM - CHRONOLOGICAL ARRANGEMENT OF THE LAST PART OF THE GOSPEL-NARRATIVES - FIRST INCIDENTS BY THE WAY.",
    ],
    out: "Follow Me",
  },
  "lumo-luke-12-sparrows": {
    // No setting: the card opens on "I tell you, my friends"; the warning
    // about the Pharisees' yeast (12:1-3) is in the segment but outside it.
    terms: [
      "Sparrow",
      "Farthing",
      "Penny",
      "Hair",
      "Hell",
      "Gehenna",
      "Providence",
      "Persecution",
      "TO THE DISCIPLES - TWO EVENTS AND THEIR MORAL.",
    ],
    out: "Sparrow",
  },
  "lumo-luke-12-worry": {
    // No setting: the card opens on "Then Jesus said to his disciples"; the
    // rich fool (12:13-21) just before it is in the segment but outside it.
    terms: [
      "Raven",
      "Lily",
      "Solomon",
      "Grass",
      "Oven",
      "Spinning",
      "Cubit",
      "Purse",
      "Bag",
      "Moth",
      "Kingdom of God",
      // Edersheim reads 12:22-34 as the moral of the rich fool, told to the
      // Peraean disciples ("little flock"); his Sermon on the Mount chapter
      // has the Rabbinic "bread in the basket" saying on anxious care.
      "TO THE DISCIPLES - TWO EVENTS AND THEIR MORAL.",
      "THE SERMON ON THE MOUNT - THE KINGDOM OF CHRIST AND RABBINIC TEACHING. [2499]",
    ],
    out: "Worry",
  },
  "lumo-luke-12-ready": {
    // No setting: the card opens on "Be dressed ready for service"; "Do not
    // worry" (12:22-34) just before it is a separate episode.
    terms: [
      "Lamp",
      "Girdle",
      "Marriage",
      "Wedding",
      "Banquet",
      "Watches",
      "Night",
      "Hour",
      "Servant",
      // Edersheim's Olivet chapter explains why the hour of the Coming was
      // left unknown ("loins girt for work"); Luke 12:35-40 has no chapter
      // of its own in his Life.
      "THE EVENING OF THE THIRD DAY IN PASSION-WEEK - ON THE MOUNT OF OLIVES: DISCOURES TO THE DISCIPLES CONCERNING THE LAST THINGS.",
    ],
    out: "Ready",
  },
  "lumo-luke-13-figtree": {
    // No setting: the card opens on "Then he told this parable"; the
    // Galileans and the tower of Siloam (13:1-5) are in the segment but
    // outside the window, so the viewer never sees them.
    terms: [
      "Fig",
      "Vineyard",
      "Husbandman",
      "Dung",
      "Fruit",
      "Three years",
      // Edersheim reads the parable as the nation's call to repent with a
      // year of grace still given; the first chapter has the context
      // (Galileans, Siloam) that the parable answers.
      "THE THREE PARABLES OF WARNING: TO THE INDIVIDUAL, TO THE NATION, AND TO THE THEOCRACY - THE FOOLISH RICH MAN - THE BARREN FIG-TREE - THE GREAT SUPPER.",
      "TO THE DISCIPLES - TWO EVENTS AND THEIR MORAL.",
    ],
    out: "Fig Tree",
  },
  "lumo-luke-10-seventytwo": {
    // No setting: the card opens on "After this the Lord appointed", which is
    // 10:1 itself; the would-be followers (9:57-62) are in another segment.
    terms: [
      "Harvest",
      "Lamb",
      "Wolf",
      "Purse",
      "Scrip",
      "Sandals",
      "Salutation",
      "Dust",
      "Sodom",
      // Edersheim's chapter on the mission of the Seventy reads their errand
      // as urgent and the greeting ban as "no time for the long Eastern
      // salutation".
      "FURTHER INCIDENTS OF THE JOURNEY TO JERUSALEM - THE MISSION AND RETURN OF THE SEVENTY - THE HOME AT BETHANY - MARTHA AND MARY",
    ],
    out: "Seventy-Two",
  },
  "lumo-luke-14-honor": {
    // No setting: the card opens on "When he noticed how the guests picked
    // the places of honor", which is 14:7 itself; the Sabbath meal and the
    // healing before it (14:1-6) end before the window.
    terms: [
      "Feast",
      "Feasts",
      "Wedding",
      "Marriage",
      "Meals",
      "Guest",
      "Room",
      "Host",
      "Humility",
      "Pharisees",
      // Edersheim: at meals "the learned and most honored occupied ... the
      // chief places" (the morning-meal chapter); the Peraean discourses
      // chapter covers this Sabbath meal and its table talk.
      "THE MORNING-MEAL IN THE PHARISEE'S HOUSE - MEALS AND FEASTS AMONG THE JEWS - CHRIST'S LAST PERÆAN WARNING TO PHARISAISM",
      "CHRIST'S DISCOURSES IN PERÆA - CLOSE OF THE PERÆAN MINISTRY",
    ],
    out: "Place of Honor",
  },
  "lumo-luke-14-banquet": {
    // No setting: the card opens on "When one of those at the table with him
    // heard this", which is 14:15 itself. The guest's blessing is in the card;
    // the host's dinner and Jesus' words before it (14:7-14) end before it.
    terms: [
      "Feast",
      "Feasts",
      "Supper",
      "Banquet",
      "Guest",
      "Invitation",
      "Servant",
      "Oxen",
      "Yoke",
      "Field",
      "Highway",
      "Hedge",
      "Lame",
      "Kingdom of God",
      "Pharisees",
      "CHRIST'S DISCOURSES IN PERÆA - CLOSE OF THE PERÆAN MINISTRY",
      "THE MORNING-MEAL IN THE PHARISEE'S HOUSE - MEALS AND FEASTS AMONG THE JEWS - CHRIST'S LAST PERÆAN WARNING TO PHARISAISM",
    ],
    out: "Great Banquet",
  },
  "lumo-luke-1-zechariah": {
    // No setting: the card opens on "In the time of Herod", which is 1:5
    // itself; Luke's prologue (1:1-4) ends before the window.
    terms: [
      "Zacharias",
      "Zechariah",
      "Elisabeth",
      "Abia",
      "Abijah",
      "Incense",
      "Altar",
      "Lot",
      "Priest",
      "Gabriel",
      // Edersheim: the lot for the incense, "only once in a lifetime", and
      // incense as the symbol of Israel's accepted prayers.
      "THE ANNUNCIATION OF ST. JOHN THE BAPTIST",
    ],
    out: "Zechariah",
  },
  "lumo-luke-1-john": {
    // No setting: the card opens on "When it was time for Elizabeth", which
    // is 1:57 itself, at the start of LUMO segment 2602.
    terms: [
      "Zacharias",
      "Zechariah",
      "Elisabeth",
      "Elizabeth",
      "John",
      "Circumcision",
      "Benedictus",
      "Horn",
      "Dayspring",
      "Wilderness",
      // Edersheim: the naming at the circumcision, "his last words had been
      // those of unbelief, his first were those of praise".
      "THE ANNUNCIATION OF JESUS THE MESSIAH, AND THE BIRTH OF HIS FORERUNNER.",
    ],
    out: "John",
  },
  "lumo-luke-1-elizabeth": {
    // No setting: the card opens on "At that time Mary got ready", which is
    // 1:39 itself; the annunciation to Mary (1:26-38) is its own episode.
    terms: [
      "Elisabeth",
      "Elizabeth",
      "Mary",
      "Magnificat",
      "Hill country",
      "Juda",
      "Hannah",
      "Abraham",
      "Humble",
      "Salutation",
      // Edersheim: Mary's journey to Elisabeth and the hymn.
      "THE ANNUNCIATION OF THE VIRGIN MARY",
    ],
    out: "Elizabeth",
  },
  "lumo-luke-2-simeon": {
    // No setting: the card opens on "On the eighth day" (2:21); the shepherds
    // before it are their own episode. Text for this story comes from the JF
    // Sermon Project scenes 008 and 009 (Drive), not the corpus; the terms
    // are here for checks only.
    terms: [
      "Simeon",
      "Purification",
      "Circumcision",
      "Turtledove",
      "Pigeon",
      "Firstborn",
      "Consolation",
      "Temple",
      "Nunc Dimittis",
    ],
    out: "Simeon",
  },
  "lumo-luke-2-anna": {
    // No setting: the card opens on "There was also a prophet, Anna" (2:36);
    // Simeon before it is its own episode. Text comes from the JF Sermon
    // Project scene 010 (Drive), not the corpus; the terms are for checks.
    terms: [
      "Anna",
      "Phanuel",
      "Penuel",
      "Asher",
      "Widow",
      "Prophetess",
      "Fasting",
      "Redemption",
      "Temple",
    ],
    out: "Anna",
  },
  "jesus-28": {
    // No setting: the card opens on the street and Jesus' question, which is
    // 13:18 itself; the healing of the bent woman before it (13:10-17) is
    // not in this chapter. The yeast (13:20-21) is told in words only.
    terms: [
      "Mustard",
      "Mustard seed",
      "Seed",
      "Leaven",
      "Yeast",
      "Meal",
      "Measure",
      "Bread",
      "Oven",
      "Garden",
      "Bird",
      "Branch",
      "Kingdom of God",
      "Kingdom of heaven",
      // Edersheim's chapter on the lake parables covers the mustard seed and
      // the leaven (told together in Matthew 13 too).
      "NEW TEACHING IN PARABLES' - THE PARABLES TO THE PEOPLE BY THE LAKE OF GALILEE, AND THOSE TO THE DISCIPLES IN CAPERNAUM",
    ],
    out: "Mustard Seed",
  },
  "jesus-29": {
    // No setting: Luke 15:1-3 is the passage itself. The card is NOT Luke 15:
    // its dialogue is the same complaint at Levi's table, Luke 5:30-32 (see
    // jesus-film-passages.ts, index 29). The parable is told in words only.
    terms: [
      "Shepherd",
      "Sheep",
      "Flock",
      "Fold",
      "Wilderness",
      "Publican",
      "Publicans",
      "Tax collector",
      "Sinner",
      "Pharisees",
      "Scribes",
      "Repentance",
      "Neighbour",
      "THE THREE PARABLES OF THE GOSPEL: OF THE RECOVERY OF THE LOST - OF THE LOST SHEEP, THE LOST DRACHM, THE LOST SON.",
    ],
    out: "Lost Sheep",
  },
  "jesus-32": {
    // Luke puts the blind man straight after the Twelve fail to understand
    // the third passion prediction ("the meaning was hidden from them"): the
    // disciples who see do not understand; the blind man does.
    setting: { reference: "Luke 18:31-34", osis: ["Luke.18", 31, 34] },
    terms: [
      "Bartimaeus",
      "Jericho",
      "Blind",
      "Blindness",
      "Nazareth",
      "Mercy",
      "Faith",
      "Highway",
      "Cloak",
      // Edersheim's chapters on Bartimaeus and on the cry "Son of David":
      // the dictionaries alone gave one lexicon line for the title, too
      // thin to explain (owner, 2026-10-05).
      "IN JERICHO AND AT BETHANY - JERICHO - A GUEST WITH ZACCHÆUS - THE HEALING OF BLIND BARTIMÆUS - THE PLOT AT JERUSALEM - AT BETHANY, AND IN THE HOUSE OF SIMON THE LEPER",
      "A GROUP OF MIRACLES AMONG A SEMI-HEATHEN POPULATION",
    ],
    out: "Bartimaeus",
  },
  "jesus-22": {
    // No setting: the card opens on Jesus praying alone with the disciples
    // near, which is 9:18 itself; the feeding of the five thousand before it
    // is a different chapter.
    terms: [
      "Peter",
      "Christ",
      "Messiah",
      "Anoint",
      "Anointing",
      "Elijah",
      "Elias",
      "John the Baptist",
      "Prophet",
      "Son of man",
      "Caesarea Philippi",
      "THE GREAT CONFESSION - THE GREAT COMMISSION - THE GREAT INSTRUCTION - THE GREAT TEMPTATION - THE GREAT DECISION.",
    ],
    out: "Peter's Confession",
  },
  "jesus-23": {
    // No setting: the card opens on the walk up the hill, which is 9:28
    // itself; Peter's confession before it is a different chapter.
    terms: [
      "Transfiguration",
      "Moses",
      "Elijah",
      "Elias",
      "Cloud",
      "Pillar of cloud",
      "Shechinah",
      "Tabernacle",
      "Booth",
      "Mount",
      "Hermon",
      "Tabor",
      "Glory",
    ],
    out: "Transfiguration",
  },
  "jesus-25": {
    // No setting: the card opens on Jesus praying apart with the disciples
    // by the stream, which is 11:1 itself; Martha and Mary before it are a
    // different chapter.
    terms: [
      "Prayer",
      "Pray",
      "Father",
      "Abba",
      "Hallow",
      "Kingdom of God",
      "Bread",
      "Daily bread",
      "Forgive",
      "Debt",
      "Temptation",
      "John the Baptist",
      "THE SERMON ON THE MOUNT - THE KINGDOM OF CHRIST AND RABBINIC TEACHING. [2499]",
    ],
    out: "Teach Us to Pray",
  },
  "jesus-26": {
    // No setting: the card opens on Jesus walking with the disciples and
    // already saying "Ask, and you will receive" (11:9); the friend at
    // midnight (11:5-8) is told in words, not shown.
    terms: [
      "Prayer",
      "Pray",
      "Friend",
      "Midnight",
      "Bread",
      "Loaf",
      "Loaves",
      "Hospitality",
      "Door",
      "Bed",
      "Importunity",
      "Scorpion",
      "Serpent",
      "Egg",
      "Holy Spirit",
    ],
    out: "Friend at Midnight",
  },
  "jesus-45": {
    // No setting: the card opens on Peter following Jesus into the courtyard,
    // which is 22:54 itself; the arrest before it is not shown.
    terms: [
      "Peter",
      "High priest",
      "Caiaphas",
      "Palace",
      "Court",
      "Porter",
      "Fire",
      "Galilean",
      "Cock-crowing",
      "Cock",
      "Repentance",
      "THURSDAY NIGHT - BEFORE ANNAS AND CAIAPHAS - PETER AND JESUS.",
    ],
    out: "Peter's Denial",
  },
}

/** What the script needs from the clip, whichever film it comes from. */
type StorySource = Pick<
  VideoSource,
  "index" | "mediaComponentId" | "title" | "passage" | "window"
> & {
  filmName: string
  /** The translation the film's own dialogue follows. */
  filmTranslation: string
  subtitles: () => Promise<string[]>
}

/**
 * A JESUS-film chapter as a StorySource: the passage and window from
 * jesus-film-passages.ts, the subtitles from the chapter's own Arclight
 * English track, cut to that window. The JESUS film's English is based on
 * the Good News Translation (the film's end card).
 */
function jesusChapter(index: number): StorySource | undefined {
  const passage = passageForChapter(index)
  const chapter = JESUS_FILM_CHAPTERS[index - 1]
  if (!passage || !chapter) return undefined
  const window = {
    startSec: passage.clipStartSec ?? 0,
    lengthSec: passage.clipLengthSec ?? 60,
  }
  return {
    index,
    mediaComponentId: chapter.id,
    title: chapter.title,
    passage: { reference: passage.reference, osisRef: passage.osisRef },
    window,
    filmName: "JESUS film",
    filmTranslation: "dialogue based on the Good News Translation",
    subtitles: async () => {
      const { subtitleUrl } = await arclightMediaInfo(chapter.id)
      if (!subtitleUrl) return []
      const r = await fetch(subtitleUrl)
      if (!r.ok) throw new Error(`subtitles ${chapter.id}: HTTP ${r.status}`)
      const end = window.startSec + window.lengthSec
      return parseSubtitles(await r.text())
        .filter((c) => c.start >= window.startSec && c.start < end)
        .map((c) => c.text.replace(/\s{2,}/g, " "))
    },
  }
}

function lumoSource(key: string): StorySource | undefined {
  const src = videoSource(key)
  if (!src) return undefined
  return {
    ...src,
    filmName: "LUMO",
    filmTranslation: "NIV",
    subtitles: () => readSubtitles(src),
  }
}

function voiceArg(
  i: number,
  fallback: DevotionalVoiceName,
): DevotionalVoiceName {
  const v = arg("voices")?.split(",")[i]
  if (!v) return fallback
  if (!(v in DEVOTIONAL_VOICES))
    throw new Error(`unknown voice in --voices: ${v}`)
  return v as DevotionalVoiceName
}

async function nextFree(p: string): Promise<string> {
  if (!existsSync(p)) return p
  const ext = path.extname(p)
  for (let v = 2; ; v++) {
    const c = `${p.slice(0, -ext.length)}_v${v}${ext}`
    if (!existsSync(c)) return c
  }
}

/** The last few English episodes in the devotional cache, newest first, so
 *  the writer can avoid echoing them (owner, 2026-10-12: the scripts had begun
 *  to sound alike). Localized copies (-ru, -es) and this story are skipped. */
async function recentEpisodes(
  skipDir: string,
  limit = 4,
): Promise<RecentEpisode[]> {
  const root = path.join(repoRoot(), "devo/cache")
  const dirs = (await readdir(root).catch(() => [] as string[])).filter(
    (d) => /^ch\d+-seq\d+$/.test(d) && d !== skipDir,
  )
  const dated = await Promise.all(
    dirs.map(async (d) => {
      const f = path.join(root, d, "devo.json")
      return existsSync(f) ? { f, t: (await stat(f)).mtimeMs } : undefined
    }),
  )
  const out: RecentEpisode[] = []
  for (const { f } of dated
    .filter((x): x is { f: string; t: number } => !!x)
    .sort((a, b) => b.t - a.t)) {
    if (out.length >= limit) break
    try {
      const d = JSON.parse(await readFile(f, "utf8")) as {
        title?: string
        openingLines?: string[]
        reflection?: { paragraphs?: { text: string }[] }
      }
      const start = (d.reflection?.paragraphs ?? [])
        .slice(0, 2)
        .map((p) => p.text)
      if (!d.title || !start.length) continue
      out.push({ title: d.title, opening: d.openingLines ?? [], start })
    } catch {
      // An unreadable cache entry is simply not a reference.
    }
  }
  return out
}

async function main() {
  const chapterArg = arg("chapter")
  const key = chapterArg ? `jesus-${chapterArg}` : (arg("source") ?? "")
  const src = chapterArg ? jesusChapter(Number(chapterArg)) : lumoSource(key)
  const story = STORIES[key]
  if (!src || !story)
    throw new Error(
      `--source= or --chapter= must be one of ${Object.keys(STORIES).join(", ")}`,
    )
  const seq = Number(arg("seq", "0"))
  const log = (m: string) => console.log(m)

  const bsb = JSON.parse(
    await readFile(path.join(repoRoot(), "devo/corpus/bsb-bible.json"), "utf8"),
  ) as {
    verses: Record<string, string>
  }
  const range = (ch: string, from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => {
      const v = bsb.verses[`${ch}.${from + i}`]
      if (!v) throw new Error(`BSB ${ch}.${from + i} missing`)
      return v
    }).join(" ")
  const pm = src.passage.osisRef.match(/^(\w+)\.(\d+)\.(\d+)-\w+\.\d+\.(\d+)$/)
  if (!pm)
    throw new Error(
      `passage osisRef not a single-chapter range: ${src.passage.osisRef}`,
    )
  const chapterKey = `${pm[1]}.${pm[2]}`
  const [v1, v2] = [Number(pm[3]), Number(pm[4])]
  const passageText = range(chapterKey, v1, v2)
  const settingText = story.setting ? range(...story.setting.osis) : undefined
  const sections = loadReflectionCorpora().ryleLuke.flatMap((e) => {
    const m = e.osisRef?.match(/^Luke\.(\d+)\.(\d+)-Luke\.(\d+)\.(\d+)$/)
    return m && `Luke.${m[1]}` === chapterKey
      ? [{ e, from: Number(m[2]), to: Number(m[4]) }]
      : []
  })
  const inside = sections.filter((s) => s.from >= v1 && s.to <= v2)
  // Ryle's section can run past the scene (Boy with a Spirit: his 9:37-45
  // also covers 9:43b-45, which the card leaves out); take the section that
  // starts inside the passage when none fits entirely. Failing that, take the
  // one that ends inside it (Not One Sparrow: his 12:1-7 opens on the
  // Pharisees' yeast, 12:1-3, which the card leaves out).
  const starting = sections.filter((s) => s.from >= v1 && s.from <= v2)
  const entries = (
    inside.length
      ? inside
      : starting.length
        ? starting
        : sections.filter((s) => s.to >= v1 && s.to <= v2)
  ).map((s) => s.e)
  if (!entries.length)
    throw new Error(`no Ryle section inside ${src.passage.reference}`)

  // Long outputs (a whole script) take minutes on the big models: the default
  // 45s cut the writer's response off mid-body.
  const llm = (model: string) =>
    createDevotionalLlm({ model, timeoutMs: 300_000 })
  // Blind writer A/B (owner, 2026-09-30): --brief-in reuses one run's brief
  // and verse so every writer gets the same material; --ab-out writes the
  // result there and leaves the devotional cache and the owner's folder alone.
  const abOut = arg("ab-out")
  const pinned = arg("brief-in")
    ? (JSON.parse(await readFile(arg("brief-in")!, "utf8")) as {
        brief: StorytellerResult["brief"]
        scripture: Awaited<ReturnType<typeof selectScriptureForPassage>>
      })
    : undefined
  // `--verse=Psalm 27:4`: close on a verse from ELSEWHERE in the Bible
  // (owner's test from Bartimaeus on, 2026-10-05). The owner picks it from
  // checked candidates; the text is the exact BSB, never the model's.
  const verseRef = arg("verse")
  const elsewhere = verseRef ? getVerseText(verseRef) : undefined
  if (verseRef && !elsewhere) throw new Error(`no BSB text for ${verseRef}`)
  const scripture =
    pinned?.scripture ??
    (elsewhere
      ? {
          reference: verseRef!,
          // A verse cut out of a longer sentence ends on its comma ("heals all
          // your diseases,"); on the closing card it has to end the thought.
          text: balanceQuotes(elsewhere).replace(
            /[,;:\u2014-]+(?=[\u201d"']*$)/,
            ".",
          ),
          translation: DEVOTIONAL_BIBLE.abbreviation,
          needsCanonicalSource: false,
        }
      : undefined) ??
    (await selectScriptureForPassage({
      reference: src.passage.reference,
      llm: llm(modelFor("scripture")),
    }))
  log(`verse: ${scripture.reference}: ${scripture.text}`)

  const result = await composeStoryteller({
    clip: { index: src.index, id: src.mediaComponentId, title: src.title },
    passage: src.passage,
    passageText,
    ...(settingText ? { settingText } : {}),
    recent: await recentEpisodes(`ch${src.index}-seq${seq}`),
    scripture,
    classic: {
      name: "J.C. Ryle, Expository Thoughts on the Gospels: Luke",
      credit: "J. C. Ryle (1816–1900)",
      entries,
    },
    ...(story.terms ? { contextTerms: story.terms } : {}),
    ...(story.ancient ? { contextAncient: story.ancient } : {}),
    corpora: loadReferenceCorpora(),
    sequence: seq,
    date: new Date().toISOString().slice(0, 10),
    verses: Object.fromEntries(
      Array.from({ length: v2 - v1 + 1 }, (_, i) => [
        `${chapterKey}.${v1 + i}`,
        bsb.verses[`${chapterKey}.${v1 + i}`]!,
      ]),
    ),
    // main reads the reflection, the takeaway and the closing verse; depth
    // the opening, the history/language notes, the question and the prayer.
    // Voices alternate per devotional (owner, 2026-10-01): `--voices=male-e,female-d`
    // swaps them.
    // `--insight-hint="history: ..."` passes the owner's leaning for the one
    // insight to the researcher (a preference it may overrule with a reason).
    ...(arg("insight-hint") ? { insightHint: arg("insight-hint") } : {}),
    voices: {
      main: voiceArg(0, "female-d"),
      depth: voiceArg(1, "male-e"),
    },
    llms: {
      research: llm(MODELS.research),
      audit: llm(MODELS.audit),
      writer: llm(arg("writer") ?? MODELS.writer),
      factCheck: llm(arg("fact-check") ?? MODELS.factCheck),
      highlights: llm(modelFor("highlighter")),
      ...(abOut ? {} : { baseline: llm(modelFor("copywriter")) }),
    },
    ...(pinned ? { brief: pinned.brief } : {}),
    ...(arg("brief-out")
      ? {
          onBrief: (brief: StorytellerResult["brief"]) =>
            writeFile(
              arg("brief-out")!,
              JSON.stringify({ brief, scripture }, null, 2),
            ),
        }
      : {}),
    log,
  })
  if (abOut) {
    await mkdir(abOut, { recursive: true })
    const tag = arg("ab-tag") ?? "run"
    await writeFile(
      path.join(abOut, `${tag}.json`),
      JSON.stringify(
        {
          writer: arg("writer") ?? MODELS.writer,
          devotional: result.devotional,
          checks: result.checks,
          openFacts: result.openFacts,
        },
        null,
        2,
      ),
    )
    log(`A/B run written to ${path.join(abOut, `${tag}.json`)}`)
    if (result.openFacts.length) process.exitCode = 2
    return
  }

  const dir = cacheDirFor(src.index, seq)
  const cached = path.join(dir, "devo.json")
  if (existsSync(cached))
    await copyFile(cached, path.join(dir, `devo.before-${Date.now()}.json`))
  await saveCachedDevo(dir, result.devotional)
  log(`wrote ${cached}`)

  const outDir =
    arg("out") ?? path.join(homedir(), "Desktop/Social Media", story.out)
  await mkdir(path.join(outDir, "work"), { recursive: true })
  const scriptPath = await nextFree(
    path.join(outDir, `script_${story.out.toLowerCase()}.txt`),
  )
  await writeFile(
    scriptPath,
    formatDevotionalScript({
      devo: result.devotional,
      source: src,
      filmName: src.filmName,
      filmTranslation: src.filmTranslation,
      subtitles: await src.subtitles(),
      classicCredit: "J. C. Ryle (Expository Thoughts on Luke, 1858)",
      reflectLeadIn: EN_LOCALE.connectors.steps.reflectAfterClip(),
      prayLeadIn: EN_LOCALE.connectors.steps.pray(),
    }) + "\n",
  )
  const d = result.devotional
  const b = result.brief
  const notes = [
    `# ${src.title}: storyteller run`,
    "",
    `Models: writer ${MODELS.writer}, research ${MODELS.research}, fact check ${MODELS.factCheck}, claim audit ${MODELS.audit}.`,
    "",
    "## Research brief (what the writer was given)",
    `- Message: ${b.message.idea}`,
    `- Tension: ${b.message.tension}`,
    `- Question points toward: ${b.message.askDirection}`,
    `- Grounding: ${b.message.grounding}`,
    `- Insight: ${b.insight ?? "none"}`,
    `- Commentator's points used: ${b.message.classicPoints?.join(", ") || "1"}`,
    ...b.history.map(
      (f) =>
        `- HISTORY (${f.source}, ${f.term}): ${f.claim}\n  Source words: "${f.quote}" (verified)`,
    ),
    ...(b.language
      ? [
          `- LANGUAGE (${b.language.verseRef}, "${b.language.englishPhrase}"): ${b.language.meaning}\n  Lexicon: "${b.language.quote}" (verified)`,
          ...(b.language.more ?? []).map(
            (m) => `  also: ${m.meaning}\n  Lexicon: "${m.quote}" (verified)`,
          ),
        ]
      : []),
    "",
    "## Dropped by the checks",
    ...(b.dropped.length ? b.dropped.map((x) => `- ${x}`) : ["- nothing"]),
    "",
    "## Checks, in order",
    ...result.checks.map((c) => `    ${c}`),
    "",
    "## Question and prayer: the current copywriter, for comparison",
    ...(result.baseline
      ? [
          `- Question: ${result.baseline.question}`,
          `- Prayer: ${result.baseline.prayer}`,
        ]
      : []),
    `(The storyteller's own: "${d.question}" / "${d.prayer}")`,
    ...(result.openFacts.length
      ? ["", "## Facts still open", ...result.openFacts.map((f) => `- ${f}`)]
      : []),
  ].join("\n")
  const notesPath = await nextFree(
    path.join(outDir, "work", "storyteller_notes.md"),
  )
  await writeFile(notesPath, notes + "\n")
  log(`\nscript: ${scriptPath}\nnotes:  ${notesPath}`)
  if (result.openFacts.length) {
    // Saved so the text can be read and fixed, but the run is not a success:
    // the render's gate will refuse it until the facts are settled.
    log(`\n⛔ ${result.openFacts.length} fact(s) still open, see the notes`)
    process.exitCode = 2
  }
}

main().catch((e) => {
  console.error("compose-storyteller failed:", e instanceof Error ? e.stack : e)
  process.exit(1)
})
