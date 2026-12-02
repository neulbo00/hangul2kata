import test from "node:test";
import assert from "node:assert/strict";
import { convert, normalizeSyllables } from "../src/index.js";

function assertPronunciationPair(word, leftIndex, rightIndex, expectedCoda, expectedOnset) {
  const syllables = normalizeSyllables(word).filter((unit) => unit.source);
  assert.equal(syllables[leftIndex]?.coda, expectedCoda, word + ": coda at " + leftIndex);
  assert.equal(syllables[rightIndex]?.onset, expectedOnset, word + ": onset at " + rightIndex);
}

test("preserves non-Hangul text and whitespace", () => {
  assert.equal(convert("Love 한글 123!"), "Love ハングㇽ 123!");
});

test("converts basic Hangul syllables", () => {
  assert.equal(convert("가나다"), "カナダ");
});

test("renders consonant-initial ㅖ with the e-row while keeping standalone 예", () => {
  assert.equal(convert("계속"), "ケソㇰ");
  assert.equal(convert("예"), "イェ");
});

test("uses the ㅜ glide base for ㅙ and ㅚ while preserving the established ㄷ+ㅚ form", () => {
  assert.equal(convert("된"), "トェン");
  assert.equal(convert("돼"), "トェ");
  assert.equal(convert("꽤"), "クェ");
  assert.equal(convert("쇠"), "スェ");
  assert.equal(convert("획"), "フェㇰ");
  assert.equal(convert("봐"), "プァ");
  assert.equal(convert("줘"), "チュォ");
});

test("uses small coda characters by default", () => {
  assert.equal(convert("각"), "カㇰ");
});

test("supports full-size coda style", () => {
  assert.equal(convert("각", { final_style: "full" }), "カク");
});

test("preserves punctuation", () => {
  assert.equal(convert("안녕!"), "アンニョン!");
});

test("user dictionary overrides a whole whitespace-delimited token", () => {
  assert.equal(convert("안녕 세상", { dictionary: { "안녕": "アンニョン(辞書)" } }), "アンニョン(辞書) セサン");
});

test("voices lenis onset after a sonorant within a word", () => {
  assert.equal(convert("한글"), "ハングㇽ");
});

test("renders initial ieung silently regardless of legacy ng_style options", () => {
  assert.equal(convert("아"), "ア");
  assert.equal(convert("아이 오이"), "アイ オイ");
  assert.equal(convert("아", { ng_style: "na" }), "ア");
  assert.equal(convert("아", { ng_style: "ng" }), "ア");
});

test("does not add a nasal prefix before a medial vowel-initial syllable", () => {
  assert.equal(convert("아까"), "アッカ");
  assert.equal(convert("안녕"), "アンニョン");
});

test("preserves coda ieung before a vowel-initial syllable", () => {
  assert.equal(convert("상아"), "サンア");
  assert.equal(convert("강아지"), "カンアジ");
});

test("keeps coda ieung as ン at the end of a word", () => {
  assert.equal(convert("강 공"), "カン コン");
  assert.equal(convert("공항"), "コンハン");
});

test("does not add a small tsu to word-initial tense onsets", () => {
  assert.equal(convert("까"), "カ");
});

test("marks a medial tense onset with a small tsu", () => {
  assert.equal(convert("아까"), "アッカ");
});

test("moves the second consonant of a complex coda before a vowel", () => {
  assert.equal(convert("닭이"), "タㇽギ");
});

test("applies ㅎ aspiration before a plain onset", () => {
  assert.equal(convert("좋다"), "チョタ");
});

test("preserves the ㅌ liaison sound before 이", () => {
  assert.equal(convert("밭이"), "パチ");
});

test("deletes ㅎ and links the sonorant from a ㅎ cluster", () => {
  assert.equal(convert("많이"), "マニ");
});

test("keeps the small semi-voiced mark as a separate Unicode code point", () => {
  const points = Array.from(convert("밥")).map(char => char.codePointAt(0));
  assert.deepEqual(points, [0x30D1, 0x31F7, 0x309A]);
});

test("voices ㅈ after an open syllable before a glide vowel", () => {
  assert.equal(convert("가져"), "カジョ");
});

test("preserves Latin s, backslashes, tabs, and line breaks", () => {
  const input = "songs\\set\t한글\nYES";
  assert.equal(convert(input), "songs\\set\tハングㇽ\nYES");
});

test("keeps dictionary optional when no entry matches", () => {
  assert.equal(convert("안녕 세상"), "アンニョン セサン");
});

test("applies a dictionary entry only to its exact whitespace-delimited token", () => {
  assert.equal(
    convert("안녕 세상 안녕", { dictionary: { "안녕": "アンニョン(辞書)" } }),
    "アンニョン(辞書) セサン アンニョン(辞書)"
  );
});


test("disables user dictionary entries when use_dictionary is false", () => {
  assert.equal(
    convert("안녕 세상", {
      dictionary: { "안녕": "アンニョン(辞書)" },
      use_dictionary: false
    }),
    "アンニョン セサン"
  );
});

test("keeps the default pronunciation conversion available with dictionary disabled", () => {
  assert.equal(
    convert("강민이", {
      dictionary: { "강민": "カンミン(辞書)" },
      use_dictionary: false
    }),
    "カンミニ"
  );
});


test("uses the Seoul katakana table for ㄷ-series ㅡ and ㅣ vowels", () => {
  assert.equal(convert("드"), "トゥ");
  assert.equal(convert("트"), "トゥ");
  assert.equal(convert("어디든"), "オディドゥン");
  assert.equal(convert("굳이"), "クジ");
  assert.equal(convert("같이"), "カチ");
  assert.equal(convert("밭이"), "パチ");
  assert.equal(convert("들었다면"), "トゥロッタミョン");
});

test("does not duplicate small tsu before a tense onset after a stop coda", () => {
  assert.equal(convert("멋대로"), "モッテロ");
  assert.equal(convert("이랬다"), "イレッタ");
  assert.equal(convert("걷다"), "コッタ");
  assert.equal(convert("엊그제"), "オックジェ");
  assert.equal(convert("걷다", { final_style: "full" }), "コッタ");
});

test("aspirates a following ㅎ after final obstruents", () => {
  assert.equal(convert("완벽한"), "ワンビョカン");
  assert.equal(convert("박힌"), "パキン");
  assert.equal(convert("갇혀"), "カチョ");
  assert.equal(convert("못해"), "モテ");
  assert.equal(convert("탁해진"), "タケジン");
  assert.equal(convert("기막히게"), "キマキゲ");
  assert.equal(convert("비슷해"), "ピステ");
  assert.equal(convert("조립하지"), "チョリパジ");
});

test("palatalizes ㄷ+ㅎ before 히 and recognized -혀 contractions without changing 맏형", () => {
  assert.equal(convert("닫히다"), "タチダ");
  assert.equal(convert("갇히다"), "カチダ");
  assert.equal(convert("굳히다"), "クチダ");
  assert.equal(convert("묻히다"), "ムチダ");
  assert.equal(convert("닫혀"), "タチョ");
  assert.equal(convert("갇혀"), "カチョ");
  assert.equal(convert("굳혀"), "クチョ");
  assert.equal(convert("묻혀"), "ムチョ");
  assert.equal(convert("맏형"), "マテョン");
});

test("preserves the sonorant in complex codas before ㅎ", () => {
  assert.equal(convert("밝히다"), "パㇽキダ");
  assert.equal(convert("넓히다"), "ノㇽピダ");
  assert.equal(convert("앉히다"), "アンチダ");
  assert.equal(convert("꽂히다"), "コチダ");
});

test("applies Standard Pronunciation Rule 19 to ㄱ, ㅂ, ㅁ, and ㅇ before ㄹ", () => {
  for (const word of ["막론", "석류", "국립"]) assertPronunciationPair(word, 0, 1, "ㅇ", "ㄴ");
  for (const word of ["협력", "법리"]) assertPronunciationPair(word, 0, 1, "ㅁ", "ㄴ");
  for (const word of ["담력", "침략"]) assertPronunciationPair(word, 0, 1, "ㅁ", "ㄴ");
  for (const word of ["강릉", "항로"]) assertPronunciationPair(word, 0, 1, "ㅇ", "ㄴ");
  assertPronunciationPair("대통령", 1, 2, "ㅇ", "ㄴ");

  assert.equal(convert("신라"), "シㇽラ");
  assert.equal(convert("난로"), "ナㇽロ");
  assert.equal(convert("막론"), "マンノン");
  assert.equal(convert("협력"), "ヒョㇺニョㇰ");
  assert.equal(convert("국립"), "クンニㇷ゚");
  assert.equal(convert("설날"), "ソㇽラㇽ");
});

test("applies Standard Pronunciation Rule 20 liquidization in both directions", () => {
  assertPronunciationPair("신라", 0, 1, "ㄹ", "ㄹ");
  assertPronunciationPair("난로", 0, 1, "ㄹ", "ㄹ");
  assertPronunciationPair("설날", 0, 1, "ㄹ", "ㄹ");
});

test("applies the registered sensory katakana exception without changing standard pronunciation", () => {
  assert.equal(convert("상견례"), "サンギョンレ");
  assert.equal(convert("「상견례」"), "「サンギョンレ」");
  assert.equal(convert("상견례를"), "サンギョンレルㇽ");
  assert.equal(convert("상견례", { dictionary: { "상견례": "ユーザー辞書" } }), "ユーザー辞書");
});

test("preserves all eleven listed Rule 20 lexical exceptions", () => {
  const exceptions = [
    "의견란", "임진란", "생산량", "결단력", "공권력", "동원령",
    "상견례", "횡단로", "이원론", "입원료", "구근류"
  ];
  for (const word of exceptions) {
    const syllables = normalizeSyllables(word).filter((unit) => unit.source);
    const leftIndex = syllables.length - 2;
    const rightIndex = syllables.length - 1;
    assertPronunciationPair(word, leftIndex, rightIndex, "ㄴ", "ㄴ");
  }
});

test("keeps listed liquidization exceptions when common particles or punctuation are attached", () => {
  for (const [word, suffix] of [
    ["의견란", "은"],
    ["생산량", "이"],
    ["상견례", "를"],
    ["입원료", "에"]
  ]) {
    const combined = word + suffix;
    assertPronunciationPair(combined, word.length - 2, word.length - 1, "ㄴ", "ㄴ");
  }

  for (const word of ["의견란,", "「생산량」", "상견례!"]) {
    const syllables = normalizeSyllables(word).filter((unit) => unit.source);
    assert.equal(syllables.at(-2).coda, "ㄴ", word + ": preceding coda");
    assert.equal(syllables.at(-1).onset, "ㄴ", word + ": following onset");
  }
});

test("does not generalize Rule 19 to ㄷ before ㄹ", () => {
  assertPronunciationPair("걷리", 0, 1, "ㄷ", "ㄹ");
});

test("does not apply liquidization across whitespace in independent mode", () => {
  assert.equal(convert("신 라"), "シン ラ");
  assert.equal(convert("막 론"), "マㇰ ロン");
});
