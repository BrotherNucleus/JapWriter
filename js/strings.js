export const strings = Object.freeze({
  states: {
    unselected: "Not selected",
    known: "Known",
    learning: "Learning"
  },
  selection: {
    selectedCount: (selected, total) => `${selected} of ${total} characters selected`,
    minimumRequired: (minimum) => `Select at least ${minimum} characters to start.`,
    ready: "Your selection is ready.",
    allKnown: "Mark all as known",
    rowKnown: "Mark row as known",
    rowLearning: "Mark row as learning",
    rowClear: "Clear row"
  },
  practiceMode: {
    learningOnly: "Only words with learning characters",
    noLearningCharacters:
      "Mark at least one character as learning to use learning-only practice.",
    noLearningWords:
      "No words match your learning characters. Mark more characters, or turn off learning-only practice."
  },
  modes: {
    writeTitle: (scriptName) => `Choose your ${scriptName.toLowerCase()}`,
    writeIntro:
      "Mark characters you know and characters you want to learn. You can change this selection whenever you like."
  },
  sentences: {
    setupTitle: "Practise sentences",
    setupIntro:
      "Read or write whole sentences that use your selected kanji. Hiragana and katakana are always included, so you do not need to select them.",
    available: (count) => `${count} ${count === 1 ? "sentence" : "sentences"} available`,
    ready: "Ready to practise.",
    kanaOnly:
      "No kanji are selected, so sentences are in kana only. Mark kanji in the Kanji tab of Write mode to use them.",
    none: "No sentences match. Mark more kanji, or turn off learning-only practice.",
    noLearningKanji:
      "Mark at least one kanji as learning in the Kanji tab of Write mode, or turn off learning-only practice.",
    read: {
      title: "Read the sentence",
      intro:
        "Type the reading in romaji, then press Enter or Check. Particles are written as they sound: は is wa and へ is e."
    },
    write: {
      title: "Write the sentence",
      intro:
        "Write the sentence one character per square, left to right. Use your selected kanji and write everything else in kana."
    },
    writeHint: (length, kanjiWords) =>
      `${length} characters, ${
        kanjiWords === 0
          ? "all kana"
          : `with ${kanjiWords} ${kanjiWords === 1 ? "word" : "words"} in kanji`
      }.`,
    canvasLabel: (length) => `Write the sentence, ${length} characters`,
    compare: "Compare your writing:",
    answer: ({ romaji, meaning }) => `${romaji} — ${meaning}`
  },
  reading: {
    setupTitle: "Read Japanese",
    setupIntro:
      "See a word, or a single kanji, and type how it is read in romaji. Everything comes from the characters you marked in Write mode.",
    practiceTitle: "Read the word",
    kanjiPracticeTitle: "Read the kanji",
    kanjiPracticeIntro:
      "Type any reading of the kanji in romaji, on or kun, then press Enter or Check. You can give several, separated by commas or slashes.",
    matchingKanji: (count) => `${count} ${count === 1 ? "kanji matches" : "kanji match"} your selection`,
    // A kun reading such as た.べる is shown as た(べる), with the okurigana in brackets.
    kanjiReadings: (label, readings) =>
      readings.length === 0
        ? ""
        : `${label}: ${readings.map((reading) => reading.kana.replace(/\.(.+)$/, "($1)")).join(", ")} (${readings
            .map((reading) => reading.romaji.at(-1))
            .join(", ")})`,
    kanjiMeaning: (meaning) => `Meaning: ${meaning}`,
    practiceIntro: "Type the reading in romaji, then press Enter or Check.",
    matchingWords: (count) => `${count} ${count === 1 ? "word matches" : "words match"} your selection`,
    ready: "Ready to read.",
    noWords: (scriptNames) =>
      `Nothing matches yet. Mark more characters in the ${scriptNames.join(" or ")} ${
        scriptNames.length === 1 ? "tab" : "tabs"
      } of Write mode.`,
    correct: "Correct!",
    incorrect: "Not quite.",
    // Words written with kanji also show their reading in kana.
    answer: ({ word, reading, romaji, alternatives = [], meaning }) => {
      const spellings = [romaji, ...alternatives].join(" or ");
      const kana = reading && reading !== word ? `${reading} (${spellings})` : spellings;
      return `Reading: ${kana} — ${meaning}`;
    },
    yourAnswer: (answer) => `You wrote: ${answer}`,
    sessionScore: (correct, total) =>
      total === 0 ? "" : `${correct} of ${total} correct this session`
  }
});
