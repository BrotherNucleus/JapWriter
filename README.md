# Japanese Writing Practice

A static web app for practicing handwritten Japanese characters. The first
version covers hiragana, katakana and the JLPT N5 kanji. Character selections are saved in the browser
using `localStorage`; word review history remains in memory.

## Run locally

No build step or dependency installation is required. Serve the project from
the repository root with any static file server, then open the displayed URL.

For example, if Python is installed:

```text
python -m http.server 8000
```

Open <http://localhost:8000/> in a browser.

Opening `index.html` directly may work for the initial skeleton, but serving
the project over HTTP is recommended as the app grows and uses JavaScript
modules.

Run the automated tests with Node.js:

```text
node --test
```

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the repository root to
GitHub Pages when changes are pushed to the default branch.

In the repository settings, set **Pages > Build and deployment > Source** to
**GitHub Actions**. The deployed site uses relative paths so it also works
when hosted under a repository subpath.

## Project status

Milestone 4 is complete: select hiragana, then practice matching words by
writing the complete word in one adaptive canvas. Its width is one character
unit and its height is multiplied by the number of characters in the word. The
writing area alternates white and very light gray character-sized squares as a
guide. The prompt shows English
meaning and romaji, while the Japanese word remains hidden until submission.
Mark each revealed character right or wrong yourself, then continue to the next
word. Words that include learning characters are prioritized, and incorrect
words return sooner. A word is kept out of the next two selections; incorrect
unseen words receive the highest review weight, followed by incorrect words;
correct words receive a lower weight. Words containing only known characters
remain eligible with a lower weight than words containing learning characters.

The word list is in `data/words-hiragana.json`. It currently contains over 200
hand-curated entries intended to be common hiragana-only vocabulary. The list
should still be reviewed and expanded before a final release. Because を is
only used as a particle, it is practised through short phrases tagged
`phrase`, such as ほんをよむ (*hon wo yomu*, "read a book"); their romaji
writes を as *wo* to tell it apart from お. For the same reason ぢ and づ are
written *di* and *du* (はなぢ is *hanadi*) so they are not confused with じ and
ず. Every hiragana character appears in at least three words, and a test
checks this.

The **Katakana** tab works the same way with its own selection, word list
(`data/words-katakana.json`, common loanwords) and review history. Small kana
are left out of both tabs; the katakana tab adds the long vowel mark ー as a
selectable character, and romaji writes it by doubling the vowel (コーヒー is
*koohii*). Every katakana character appears in at least three words except
ヲ, ヂ and ヅ, which can be selected but are not used in katakana words.

The **Kanji** tab covers the 80 kanji of JLPT N5, grouped by topic, with its
own selection. Kanji are practised one at a time: the prompt shows a kanji's
meaning and its on and kun readings (from `data/kanji-readings.json`), you
write the kanji, and then mark it yourself.

`data/words-kanji.json` holds 254 words written with N5 kanji, kept for a later
word mode; practice does not use it yet. In it, kana written with kanji (食べる)
never need to be selected, every kanji appears in at least three words, and
words with more than one common reading list the others under `alternatives`
(日本 is *nihon* or *nippon*). Tests check this list like the others.

No external dataset is used for any word list, so there is no third-party
word-list license to record.

## Reading practice

Switch from **Write** to **Read** at the top of the page to practise reading.
Choose Hiragana, Katakana, Both kana or Kanji; the app shows a word and you type
its reading in romaji. Kanji are read one at a time instead of as words: any
on or kun reading from `data/kanji-readings.json` is accepted (金 is *kin*,
*kon*, *kane* or *kana*), and several can be given at once separated by commas
or slashes (*kane/kin*), in which case each must be right. Kun readings with
okurigana accept the kanji's part alone or the whole word (食 accepts *ta* and
*taberu*). Words come from the characters marked known or learning
in Write mode (Both kana combines the hiragana and katakana selections), and the learning-only switch
applies here too. Answers are checked automatically and accept common
spellings: long vowels as doubled vowels, *ou* or macrons (*koohii*, *kouhii*,
*kōhī*), を as *o* or *wo*, ぢ/づ as *ji*/*zu* or *di*/*du*, *m* before b/p
(*tempura*), and *si*, *ti*, *tu*, *hu*. Wrong answers come back sooner, as in
writing practice. A test checks that every word's romaji matches its kana.

## Sentence practice

The **Sentences** tab offers whole sentences (`data/sentences.json`) with a Read
and a Write exercise. A word appears in kanji when all of its kanji are marked
in the Kanji tab, and in kana otherwise; kana never need to be selected. When
any kanji are marked, only sentences using at least one of them are offered;
with none marked, sentences are in kana. Learning-only practice requires a
learning kanji. Read checks the romaji of the whole sentence, with particles
written as they sound (は *wa*, へ *e*, を *o* or *wo*). Write shows the meaning
and romaji, gives one square per character, and is marked right or wrong by
you. In the data, `{学校|がっこう}` is a kanji word with its reading.

Selected known and learning characters are restored automatically when the app
is reopened in the same browser. Clearing that browser's site data resets the
selection.

Use **Download selection** to save the character states as a JSON file and
**Upload selection** to restore that file on another device or browser. Upload
files are validated before they replace the current selection. Each tab saves
and uploads its own selection file; a katakana file is rejected on the
Hiragana tab and vice versa.
