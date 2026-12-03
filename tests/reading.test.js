import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CHARACTER_STATES, SCRIPTS } from "../js/characters.js";
import { ALL_KANJI } from "../js/characters.js";
import {
  combineSelections,
  countReadableWords,
  isCorrectKanjiReading,
  READ_SOURCES,
  toKanjiItem
} from "../js/reading.js";
import { isCorrectReading, normalizeRomaji } from "../js/romaji.js";
import { availableSentences, renderSentence } from "../js/sentences.js";
import { createMemoryStorage } from "../js/storage.js";

test("readings match regardless of spacing, case and long-vowel spelling", () => {
  assert.ok(isCorrectReading("sakura", "sakura"));
  assert.ok(isCorrectReading("  Sakura ", "sakura"));
  assert.ok(isCorrectReading("hon o yomu", "hon wo yomu"));
  assert.ok(isCorrectReading("honwoyomu", "hon wo yomu"));
  assert.ok(isCorrectReading("kouhii", "koohii"));
  assert.ok(isCorrectReading("kōhī", "koohii"));
  assert.ok(isCorrectReading("otōsan", "otousan"));
  assert.ok(isCorrectReading("hanaji", "hanadi"));
  assert.ok(isCorrectReading("tsuzuku", "tsuduku"));
  assert.ok(isCorrectReading("tempura", "tenpura"));
  assert.ok(isCorrectReading("hune", "fune"));
  assert.ok(isCorrectReading("tukue", "tsukue"));
  assert.ok(isCorrectReading("sita", "shita"));
  assert.ok(isCorrectReading("tizu", "chizu"));
});

test("words with more than one reading accept each of them", () => {
  assert.ok(isCorrectReading("nihon", "nihon", ["nippon"]));
  assert.ok(isCorrectReading("nippon", "nihon", ["nippon"]));
  assert.ok(!isCorrectReading("nipon", "nihon", ["nippon"]));
});

test("kana words store their reading as the word itself", () => {
  for (const script of [SCRIPTS.hiragana, SCRIPTS.katakana]) {
    const url = new URL(script.wordsUrl, new URL("../", import.meta.url));
    const words = JSON.parse(readFileSync(url, "utf8"));
    assert.deepEqual(words.filter((entry) => entry.reading !== entry.word), []);
  }
});

test("wrong or empty readings are rejected", () => {
  assert.ok(!isCorrectReading("sakra", "sakura"));
  assert.ok(!isCorrectReading("kohi", "koohii"));
  assert.ok(!isCorrectReading("", "sakura"));
  assert.ok(!isCorrectReading("   ", "sakura"));
  assert.ok(!isCorrectReading("ojisan", "ojiisan"));
});

test("combined selections include characters from every chosen script", () => {
  const storages = {
    hiragana: createMemoryStorage(SCRIPTS.hiragana),
    katakana: createMemoryStorage(SCRIPTS.katakana)
  };
  storages.hiragana.setCharacterState("あ", CHARACTER_STATES.known);
  storages.katakana.setCharacterState("ア", CHARACTER_STATES.learning);

  const both = combineSelections(storages, READ_SOURCES.both);
  assert.equal(both["あ"], CHARACTER_STATES.known);
  assert.equal(both["ア"], CHARACTER_STATES.learning);
  assert.ok(!("ア" in combineSelections(storages, READ_SOURCES.hiragana)));
});

test("readable word count respects the selection and learning-only mode", () => {
  const words = [{ word: "あい" }, { word: "いえ" }, { word: "アイ" }];
  const selection = {
    あ: CHARACTER_STATES.known,
    い: CHARACTER_STATES.learning,
    え: CHARACTER_STATES.known,
    ア: CHARACTER_STATES.known,
    イ: CHARACTER_STATES.known
  };
  assert.equal(countReadableWords(words, selection, false), 3);
  assert.equal(countReadableWords(words, selection, true), 2);
});

// Independent kana-to-romaji conversion, used only to check the word lists.
const KANA_ROMAJI = Object.fromEntries(
  [
    "あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso",
    "たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho",
    "まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をwo んn",
    "がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢdi づdu でde どdo",
    "ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo"
  ]
    .join(" ")
    .split(" ")
    .flatMap((pair) => {
      const kana = pair[0];
      const romaji = pair.slice(1);
      const katakana = String.fromCodePoint(kana.codePointAt(0) + 0x60);
      return [[kana, romaji], [katakana, romaji]];
    })
);

const SMALL_VOWELS = { ゃ: "a", ゅ: "u", ょ: "o" };

function kanaToRomaji(kana) {
  let romaji = "";
  let doubleNext = false;
  // Katakana small kana are not in the table, so read on readings as hiragana.
  const characters = [...kana.replace(/[ァ-ヶ]/g, (character) =>
    String.fromCodePoint(character.codePointAt(0) - 0x60)
  )];
  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index];
    if (character === "ー") {
      romaji += romaji.at(-1);
      continue;
    }
    if (character === "っ") {
      doubleNext = true;
      continue;
    }
    let syllable = KANA_ROMAJI[character];
    const small = SMALL_VOWELS[characters[index + 1]];
    if (small) {
      // きゃ is kya, but しゃ, ちゃ and じゃ are sha, cha and ja.
      syllable = /^(sh|ch|j)/.test(syllable)
        ? syllable.replace(/i$/, small)
        : syllable.replace(/i$/, `y${small}`);
      index += 1;
    }
    if (doubleNext) {
      romaji += syllable.startsWith("ch") ? "t" : syllable[0];
      doubleNext = false;
    }
    romaji += syllable;
  }
  return romaji;
}

test("kana conversion used by the word list check handles small kana", () => {
  assert.equal(kanaToRomaji("がっこう"), "gakkou");
  assert.equal(kanaToRomaji("しゅっこく"), "shukkoku");
  assert.equal(kanaToRomaji("ろっぴゃく"), "roppyaku");
  assert.equal(kanaToRomaji("ちょうじょ"), "choujo");
});

for (const script of Object.values(SCRIPTS)) {
  test(`${script.id} word list romaji matches the kana`, () => {
    const url = new URL(script.wordsUrl, new URL("../", import.meta.url));
    const words = JSON.parse(readFileSync(url, "utf8"));
    const mismatches = words
      .filter((entry) => normalizeRomaji(kanaToRomaji(entry.reading)) !== normalizeRomaji(entry.romaji))
      .map((entry) => `${entry.word}: ${entry.romaji} (expected ${kanaToRomaji(entry.reading)})`);
    assert.deepEqual(mismatches, []);
  });
}

const kanjiReadings = JSON.parse(
  readFileSync(new URL("../data/kanji-readings.json", import.meta.url), "utf8")
);

test("every N5 kanji has readings, listed once", () => {
  assert.deepEqual(kanjiReadings.map((entry) => entry.kanji), [...ALL_KANJI]);
  for (const entry of kanjiReadings) {
    assert.ok(entry.on.length + entry.kun.length > 0, `${entry.kanji} has no readings`);
    assert.equal(typeof entry.meaning, "string");
  }
});

test("kanji reading romaji matches the kana", () => {
  const mismatches = [];
  for (const entry of kanjiReadings) {
    for (const reading of [...entry.on, ...entry.kun]) {
      const [stem, okurigana = ""] = reading.kana.split(".");
      const expected = okurigana ? [stem, stem + okurigana] : [stem];
      const actual = expected.map(kanaToRomaji);
      if (actual.join() !== reading.romaji.join()) {
        mismatches.push(`${entry.kanji} ${reading.kana}: ${reading.romaji} (expected ${actual})`);
      }
    }
  }
  assert.deepEqual(mismatches, []);
});

test("a kanji accepts any of its readings, alone or several at once", () => {
  const gold = toKanjiItem(kanjiReadings.find((entry) => entry.kanji === "金"));
  const eat = toKanjiItem(kanjiReadings.find((entry) => entry.kanji === "食"));
  assert.ok(isCorrectKanjiReading("kane", gold));
  assert.ok(isCorrectKanjiReading("KIN", gold));
  assert.ok(isCorrectKanjiReading("kane/kin", gold));
  assert.ok(isCorrectKanjiReading("kin, kane", gold));
  assert.ok(isCorrectKanjiReading("taberu", eat));
  assert.ok(isCorrectKanjiReading("shoku", eat));
  assert.ok(!isCorrectKanjiReading("kane/shoku", gold));
  assert.ok(!isCorrectKanjiReading("gin", gold));
  assert.ok(!isCorrectKanjiReading(" / ", gold));
});

test("kanji read in reading mode count one by one", () => {
  const items = kanjiReadings.map(toKanjiItem);
  const selection = createMemoryStorage(SCRIPTS.kanji).getSelection();
  selection["金"] = CHARACTER_STATES.known;
  selection["食"] = CHARACTER_STATES.learning;
  assert.equal(countReadableWords(items, selection, false), 2);
  assert.equal(countReadableWords(items, selection, true), 1);
});

const sentences = JSON.parse(
  readFileSync(new URL("../data/sentences.json", import.meta.url), "utf8")
);

test("sentence romaji matches its kana, with particles as they sound", () => {
  const mismatches = sentences.filter((entry) => {
    const reading = entry.text.replace(/\{[^|}]+\|([^}]+)\}/g, "$1");
    // は may be ha or wa and へ may be he or e, so try every combination.
    let spellings = [""];
    for (const part of reading.split(/([はへ])/)) {
      const options = { は: ["ha", "wa"], へ: ["he", "e"] }[part] ?? [part ? kanaToRomaji(part) : ""];
      spellings = spellings.flatMap((start) => options.map((option) => start + option));
    }
    return !spellings.some((text) => normalizeRomaji(text) === normalizeRomaji(entry.romaji));
  });
  assert.deepEqual(mismatches, []);
});

test("sentences are unique, short enough and cover every kanji", () => {
  const kanji = new Set(ALL_KANJI);
  assert.equal(new Set(sentences.map((entry) => entry.text)).size, sentences.length);
  const counts = Object.fromEntries(ALL_KANJI.map((character) => [character, 0]));
  for (const entry of sentences) {
    const { reading } = renderSentence(entry, {});
    assert.ok([...reading].length <= 20, entry.text);
    const marked = [...entry.text.matchAll(/\{([^|}]+)\|/g)].flatMap((match) => [...match[1]]);
    marked.forEach((character) => {
      assert.ok(kanji.has(character), entry.text + " " + character);
      counts[character] += 1;
    });
    assert.ok(!/[一-鿿]/.test(reading), entry.text);
  }
  const rare = Object.entries(counts).filter(([, count]) => count < 2);
  assert.deepEqual(rare, []);
});

test("sentences use selected kanji and kana for the rest", () => {
  const entry = { text: "{学校|がっこう}へ{行|い}きます" };
  const empty = createMemoryStorage(SCRIPTS.kanji).getSelection();
  const { known, learning } = CHARACTER_STATES;
  assert.equal(renderSentence(entry, empty).word, "がっこうへいきます");
  assert.equal(renderSentence(entry, { ...empty, 学: known, 行: learning }).word, "がっこうへ行きます");
  assert.equal(renderSentence(entry, { ...empty, 学: known, 校: known }).word, "学校へいきます");

  assert.equal(availableSentences([entry], empty).length, 1);
  assert.equal(availableSentences([entry], { ...empty, 山: known }).length, 0);
  assert.equal(availableSentences([entry], { ...empty, 行: known }, true).length, 0);
  assert.equal(availableSentences([entry], { ...empty, 行: learning }, true).length, 1);
});

test("sentence answers ignore spacing and punctuation", () => {
  assert.ok(isCorrectReading("Ima, nanji desu ka?", "ima nanji desu ka"));
  assert.ok(!isCorrectReading("gakkou he ikimasu", "gakkou e ikimasu"));
});
