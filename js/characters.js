export const CHARACTER_STATES = Object.freeze({
  unselected: "unselected",
  known: "known",
  learning: "learning"
});

export const HIRAGANA_ROWS = Object.freeze([
  { label: "あ row", characters: ["あ", "い", "う", "え", "お"] },
  { label: "か row", characters: ["か", "き", "く", "け", "こ"] },
  { label: "さ row", characters: ["さ", "し", "す", "せ", "そ"] },
  { label: "た row", characters: ["た", "ち", "つ", "て", "と"] },
  { label: "な row", characters: ["な", "に", "ぬ", "ね", "の"] },
  { label: "は row", characters: ["は", "ひ", "ふ", "へ", "ほ"] },
  { label: "ま row", characters: ["ま", "み", "む", "め", "も"] },
  { label: "や row", characters: ["や", "ゆ", "よ"] },
  { label: "ら row", characters: ["ら", "り", "る", "れ", "ろ"] },
  { label: "わ row", characters: ["わ", "を", "ん"] },
  { label: "が row", characters: ["が", "ぎ", "ぐ", "げ", "ご"] },
  { label: "ざ row", characters: ["ざ", "じ", "ず", "ぜ", "ぞ"] },
  { label: "だ row", characters: ["だ", "ぢ", "づ", "で", "ど"] },
  { label: "ば row", characters: ["ば", "び", "ぶ", "べ", "ぼ"] },
  { label: "ぱ row", characters: ["ぱ", "ぴ", "ぷ", "ぺ", "ぽ"] }
]);

// Characters that older saved selections may contain but the app no longer offers.
export const RETIRED_CHARACTERS = Object.freeze(
  ["ぁ", "ぃ", "ぅ", "ぇ", "ぉ", "ゃ", "ゅ", "ょ", "っ", "ゎ"]
);

export const ALL_HIRAGANA = Object.freeze(
  HIRAGANA_ROWS.flatMap((row) => row.characters)
);

export const KATAKANA_ROWS = Object.freeze([
  { label: "ア row", characters: ["ア", "イ", "ウ", "エ", "オ"] },
  { label: "カ row", characters: ["カ", "キ", "ク", "ケ", "コ"] },
  { label: "サ row", characters: ["サ", "シ", "ス", "セ", "ソ"] },
  { label: "タ row", characters: ["タ", "チ", "ツ", "テ", "ト"] },
  { label: "ナ row", characters: ["ナ", "ニ", "ヌ", "ネ", "ノ"] },
  { label: "ハ row", characters: ["ハ", "ヒ", "フ", "ヘ", "ホ"] },
  { label: "マ row", characters: ["マ", "ミ", "ム", "メ", "モ"] },
  { label: "ヤ row", characters: ["ヤ", "ユ", "ヨ"] },
  { label: "ラ row", characters: ["ラ", "リ", "ル", "レ", "ロ"] },
  { label: "ワ row", characters: ["ワ", "ヲ", "ン"] },
  { label: "ガ row", characters: ["ガ", "ギ", "グ", "ゲ", "ゴ"] },
  { label: "ザ row", characters: ["ザ", "ジ", "ズ", "ゼ", "ゾ"] },
  { label: "ダ row", characters: ["ダ", "ヂ", "ヅ", "デ", "ド"] },
  { label: "バ row", characters: ["バ", "ビ", "ブ", "ベ", "ボ"] },
  { label: "パ row", characters: ["パ", "ピ", "プ", "ペ", "ポ"] },
  { label: "Long vowel mark", characters: ["ー"] }
]);

export const ALL_KATAKANA = Object.freeze(
  KATAKANA_ROWS.flatMap((row) => row.characters)
);

// The kanji of JLPT N5, grouped by topic.
export const KANJI_ROWS = Object.freeze([
  { label: "Numbers", characters: ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"] },
  { label: "Large numbers and money", characters: ["百", "千", "万", "円"] },
  { label: "Days of the week", characters: ["日", "月", "火", "水", "木", "金", "土"] },
  { label: "Time", characters: ["年", "時", "分", "間", "午", "前", "後", "今", "半", "毎"] },
  { label: "People", characters: ["人", "男", "女", "子", "父", "母", "友", "名"] },
  { label: "Directions and position", characters: ["上", "下", "中", "外", "右", "左", "東", "西", "南", "北"] },
  { label: "Describing things", characters: ["大", "小", "長", "高", "白"] },
  { label: "Nature", characters: ["山", "川", "天", "気", "雨"] },
  { label: "School", characters: ["学", "校", "生", "先", "本", "語"] },
  { label: "Actions", characters: ["行", "来", "出", "入", "見", "聞", "食", "読", "書", "話", "休"] },
  { label: "Other", characters: ["国", "電", "車", "何"] }
]);

export const ALL_KANJI = Object.freeze(KANJI_ROWS.flatMap((row) => row.characters));

export const SCRIPTS = Object.freeze({
  hiragana: Object.freeze({
    id: "hiragana",
    name: "Hiragana",
    rows: HIRAGANA_ROWS,
    characters: ALL_HIRAGANA,
    retiredCharacters: RETIRED_CHARACTERS,
    storageKey: "japwriter.selection",
    wordsUrl: "./data/words-hiragana.json"
  }),
  katakana: Object.freeze({
    id: "katakana",
    name: "Katakana",
    rows: KATAKANA_ROWS,
    characters: ALL_KATAKANA,
    retiredCharacters: Object.freeze([]),
    storageKey: "japwriter.katakana.selection",
    wordsUrl: "./data/words-katakana.json"
  }),
  kanji: Object.freeze({
    id: "kanji",
    name: "Kanji",
    rows: KANJI_ROWS,
    characters: ALL_KANJI,
    retiredCharacters: Object.freeze([]),
    // Kanji are practised one at a time, in both writing and reading, using
    // their on and kun readings.
    singleCharacters: true,
    readingsUrl: "./data/kanji-readings.json",
    // Kanji words (食べる), kept for a later word mode. Their kana do not need
    // to be selected. Practice does not use this list yet.
    kanaInWords: true,
    storageKey: "japwriter.kanji.selection",
    wordsUrl: "./data/words-kanji.json"
  })
});
