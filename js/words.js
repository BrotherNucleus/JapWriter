import { CHARACTER_STATES } from "./characters.js";

// A word matches when every character the selection tracks is selected.
// Characters the selection does not track, such as the kana written with
// kanji (食べる), are always allowed.
export function filterWords(words, selection) {
  const selected = new Set(
    Object.entries(selection)
      .filter(([, state]) => state !== CHARACTER_STATES.unselected)
      .map(([character]) => character)
  );
  return words.filter((entry) =>
    [...entry.word].every(
      (character) => !(character in selection) || selected.has(character)
    )
  );
}

export async function loadWords(url = "./data/words-hiragana.json") {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load word data (${response.status}).`);
  }
  const words = await response.json();
  if (!Array.isArray(words)) {
    throw new Error("Word data must be an array.");
  }
  return words;
}

const scriptWordCache = new Map();

// Load a script's word list once and share it between writing and reading.
export function loadScriptWords(script) {
  if (!scriptWordCache.has(script.id)) {
    const request = loadWords(script.wordsUrl).catch((error) => {
      scriptWordCache.delete(script.id);
      throw error;
    });
    scriptWordCache.set(script.id, request);
  }
  return scriptWordCache.get(script.id);
}

// Turn an entry of data/kanji-readings.json into a practice item. Each kanji is
// its own "word", so the scheduler and learning-only mode work unchanged.
export function toKanjiItem({ kanji, meaning, on, kun }) {
  return { word: kanji, meaning, on, kun };
}

const practiceItemCache = new Map();

// What a script is practised with: single kanji with their readings for the
// kanji script, words for the kana scripts. Shared by writing and reading.
export function loadPracticeItems(script) {
  if (!script.singleCharacters) {
    return loadScriptWords(script);
  }
  if (!practiceItemCache.has(script.id)) {
    const request = loadWords(script.readingsUrl)
      .then((entries) => entries.map(toKanjiItem))
      .catch((error) => {
        practiceItemCache.delete(script.id);
        throw error;
      });
    practiceItemCache.set(script.id, request);
  }
  return practiceItemCache.get(script.id);
}

export function getLearningCount(word, selection) {
  return [...word].filter(
    (character) => selection[character] === CHARACTER_STATES.learning
  ).length;
}
