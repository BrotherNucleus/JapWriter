import { createDrawingCanvas } from "./canvas.js";
import { CHARACTER_STATES, SCRIPTS } from "./characters.js";
import { isCorrectReading } from "./romaji.js";
import { createScheduler } from "./scheduler.js";
import { strings } from "./strings.js";
import { getLearningCount, loadWords } from "./words.js";

const SENTENCES_URL = "./data/sentences.json";
const MAX_CELL_SIZE = 96;
const MIN_COLUMNS = 3;
const RUBY_PATTERN = /\{([^|}]+)\|([^}]+)\}/g;

// A sentence marks each kanji word with its reading, as in {学校|がっこう}へ.
// A word is shown in kanji only when all of its kanji are selected, and in
// kana otherwise, so kana never need to be selected.
export function renderSentence(entry, selection) {
  let kanjiUsed = 0;
  const word = entry.text.replace(RUBY_PATTERN, (match, kanji, kana) => {
    const usable = [...kanji].every(
      (character) =>
        character in selection && selection[character] !== CHARACTER_STATES.unselected
    );
    if (!usable) return kana;
    kanjiUsed += 1;
    return kanji;
  });
  const reading = entry.text.replace(RUBY_PATTERN, "$2");
  return { ...entry, word, reading, kanjiUsed };
}

// Sentences that use the selected kanji. With no kanji selected, every
// sentence is offered in kana.
export function availableSentences(entries, selection, learningOnly = false) {
  const hasKanji = Object.values(selection).some(
    (state) => state !== CHARACTER_STATES.unselected
  );
  return entries
    .map((entry) => renderSentence(entry, selection))
    .filter((sentence) => !hasKanji || sentence.kanjiUsed > 0)
    .filter((sentence) => !learningOnly || getLearningCount(sentence.word, selection) > 0);
}

export function createSentenceMode({ storages, preferences, setHeader, setModeTabsVisible }) {
  const find = (id) => document.querySelector(`#sentence-${id}`);
  const setupScreen = find("setup-screen");
  const practiceScreen = find("practice-screen");
  const exerciseChoice = find("exercise-choice");
  const setupStatus = find("setup-status");
  const setupMessage = find("setup-message");
  const learningOnlyToggle = find("learning-only-toggle");
  const startButton = find("start-button");
  const backButton = find("back-button");
  const practiceTitle = find("practice-title");
  const prompt = find("prompt");
  const form = find("form");
  const answerInput = find("answer");
  const checkButton = find("check-button");
  const writeArea = find("write-area");
  const surface = find("surface");
  const canvas = find("canvas");
  const undoButton = find("undo-button");
  const clearButton = find("clear-button");
  const submitButton = find("submit-button");
  const feedback = find("feedback");
  const marking = find("marking");
  const nextButton = find("next-button");
  const sessionStatus = find("session-status");

  let entriesRequest = null;
  const schedulers = {};
  let exercise = null;
  let current = null;
  let answered = false;
  let session = { correct: 0, total: 0 };
  let canvasController = null;
  let renderToken = 0;

  function loadEntries() {
    entriesRequest ??= loadWords(SENTENCES_URL).catch((error) => {
      entriesRequest = null;
      throw error;
    });
    return entriesRequest;
  }

  function getSelection() {
    return storages[SCRIPTS.kanji.id].getSelection();
  }

  // Keep review history until the kanji selection changes the sentences.
  function getScheduler(sentences) {
    const key = sentences.map((sentence) => sentence.word).join("\n");
    if (schedulers[exercise]?.key !== key) {
      schedulers[exercise] = { key, scheduler: createScheduler(sentences) };
    }
    return schedulers[exercise].scheduler;
  }

  async function renderSetup() {
    const token = ++renderToken;
    exerciseChoice.querySelectorAll("input").forEach((input) => {
      input.checked = input.value === preferences.getSentenceExercise();
    });
    const learningOnly = preferences.getLearningOnly();
    learningOnlyToggle.checked = learningOnly;
    startButton.disabled = true;
    setupStatus.textContent = "";

    let entries;
    try {
      entries = await loadEntries();
    } catch (error) {
      if (token === renderToken) setupMessage.textContent = error.message;
      return;
    }
    if (token !== renderToken) return;

    const selection = getSelection();
    const states = Object.values(selection);
    const count = availableSentences(entries, selection, learningOnly).length;
    setupStatus.textContent = strings.sentences.available(count);
    startButton.disabled = count === 0;
    if (count === 0) {
      setupMessage.textContent = learningOnly && !states.includes(CHARACTER_STATES.learning)
        ? strings.sentences.noLearningKanji
        : strings.sentences.none;
    } else if (states.every((state) => state === CHARACTER_STATES.unselected)) {
      setupMessage.textContent = strings.sentences.kanaOnly;
    } else {
      setupMessage.textContent = strings.sentences.ready;
    }
  }

  function leavePractice() {
    renderToken += 1;
    canvasController?.destroy();
    canvasController = null;
    setupScreen.hidden = true;
    practiceScreen.hidden = true;
  }

  function showSetup() {
    leavePractice();
    setupScreen.hidden = false;
    setModeTabsVisible(true);
    setHeader(strings.sentences.setupTitle, strings.sentences.setupIntro);
    renderSetup();
  }

  function addLine(container, text, className = "", lang = "") {
    const line = document.createElement("p");
    line.textContent = text;
    if (className) line.className = className;
    if (lang) line.lang = lang;
    container.append(line);
  }

  // One square per character, filled left to right and then row by row.
  function setUpCanvas(length) {
    const available = writeArea.clientWidth - 4;
    const cell = Math.min(MAX_CELL_SIZE, Math.floor(available / MIN_COLUMNS));
    const columns = Math.min(length, Math.floor(available / cell));
    const rows = Math.ceil(length / columns);
    surface.style.setProperty("--cell", `${cell}px`);
    surface.style.width = `${columns * cell}px`;
    surface.style.height = `${rows * cell}px`;
    canvas.setAttribute("aria-label", strings.sentences.canvasLabel(length));
    canvasController?.destroy();
    canvasController = createDrawingCanvas(canvas, { onChange: updateWriteButtons });
    canvasController.setEnabled(true);
    updateWriteButtons();
  }

  function updateWriteButtons() {
    const empty = !canvasController?.hasStrokes();
    submitButton.disabled = empty;
    undoButton.disabled = empty || answered;
    clearButton.disabled = empty || answered;
  }

  async function showSentence() {
    const token = ++renderToken;
    const entries = await loadEntries();
    if (token !== renderToken) return;
    const selection = getSelection();
    const learningOnly = preferences.getLearningOnly();
    const sentences = availableSentences(entries, selection);
    current = getScheduler(sentences).next(selection, { learningOnly });
    if (!current) {
      showSetup();
      return;
    }

    const reading = exercise === "read";
    const length = [...current.word].length;
    answered = false;
    prompt.replaceChildren();
    prompt.className = reading ? "" : "prompt-area";
    if (reading) {
      addLine(prompt, `${current.word}。`, "sentence-text", "ja");
    } else {
      addLine(prompt, current.meaning, "prompt-meaning");
      addLine(prompt, current.romaji, "prompt-reading");
      addLine(prompt, strings.sentences.writeHint(length, current.kanjiUsed), "sentence-hint");
    }
    form.hidden = !reading;
    checkButton.hidden = false;
    answerInput.value = "";
    answerInput.disabled = false;
    writeArea.hidden = reading;
    submitButton.hidden = false;
    feedback.hidden = true;
    feedback.removeAttribute("data-result");
    marking.hidden = true;
    nextButton.hidden = true;
    renderSessionStatus();
    if (reading) {
      answerInput.focus();
    } else {
      setUpCanvas(length);
    }
  }

  function renderSessionStatus() {
    sessionStatus.textContent = strings.reading.sessionScore(session.correct, session.total);
  }

  function showAnswer(heading, extra) {
    feedback.replaceChildren();
    addLine(feedback, heading, "read-feedback-heading");
    addLine(feedback, `${current.word}。`, "sentence-answer", "ja");
    if (current.reading !== current.word) addLine(feedback, current.reading, "", "ja");
    addLine(feedback, strings.sentences.answer(current));
    if (extra) addLine(feedback, extra, "read-feedback-yours");
    feedback.hidden = false;
  }

  function finish(correct) {
    schedulers[exercise].scheduler.record(current, correct);
    session.total += 1;
    if (correct) session.correct += 1;
    feedback.dataset.result = correct ? "correct" : "incorrect";
    renderSessionStatus();
    nextButton.hidden = false;
    nextButton.focus();
  }

  function checkAnswer() {
    if (answered || !current) return;
    const answer = answerInput.value.trim();
    if (!answer) {
      answerInput.focus();
      return;
    }
    answered = true;
    const correct = isCorrectReading(answer, current.romaji, current.alternatives);
    showAnswer(
      correct ? strings.reading.correct : strings.reading.incorrect,
      correct ? "" : strings.reading.yourAnswer(answer)
    );
    answerInput.disabled = true;
    checkButton.hidden = true;
    finish(correct);
  }

  function submitWriting() {
    if (answered || !current) return;
    answered = true;
    canvasController.setEnabled(false);
    updateWriteButtons();
    submitButton.hidden = true;
    showAnswer(strings.sentences.compare);
    marking.hidden = false;
    marking.querySelector("button").focus();
  }

  exerciseChoice.addEventListener("change", (event) => {
    preferences.setSentenceExercise(event.target.value);
    renderSetup();
  });

  learningOnlyToggle.addEventListener("change", () => {
    preferences.setLearningOnly(learningOnlyToggle.checked);
    renderSetup();
  });

  startButton.addEventListener("click", () => {
    exercise = preferences.getSentenceExercise();
    session = { correct: 0, total: 0 };
    setupScreen.hidden = true;
    practiceScreen.hidden = false;
    setModeTabsVisible(false);
    const text = strings.sentences[exercise];
    practiceTitle.textContent = text.title;
    setHeader(text.title, text.intro);
    showSentence();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    checkAnswer();
  });

  undoButton.addEventListener("click", () => canvasController?.undo());
  clearButton.addEventListener("click", () => canvasController?.clear());
  submitButton.addEventListener("click", submitWriting);

  marking.addEventListener("click", (event) => {
    const button = event.target.closest("[data-result]");
    if (!button) return;
    marking.hidden = true;
    finish(button.dataset.result === "correct");
  });

  nextButton.addEventListener("click", showSentence);
  backButton.addEventListener("click", showSetup);

  return { showSetup, hide: leavePractice };
}
