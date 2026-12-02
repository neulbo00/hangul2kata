const ONSET = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
const VOWEL = ["ㅏ","ㅐ","ㅑ","ㅒ","ㅓ","ㅔ","ㅕ","ㅖ","ㅗ","ㅘ","ㅙ","ㅚ","ㅛ","ㅜ","ㅝ","ㅞ","ㅟ","ㅠ","ㅡ","ㅢ","ㅣ"];
const CODA = ["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];

export function decompose(text) {
  return Array.from(text, (char) => {
    const code = char.codePointAt(0);
    if (code < 0xAC00 || code > 0xD7A3) return { raw: char };
    const n = code - 0xAC00;
    return {
      onset: ONSET[Math.floor(n / 588)],
      vowel: VOWEL[Math.floor((n % 588) / 28)],
      coda: CODA[n % 28],
      source: char
    };
  });
}

const SIMPLE_CODA = {
  "ㄳ":"ㄱ","ㄵ":"ㄴ","ㄶ":"ㄴ","ㄺ":"ㄱ","ㄻ":"ㅁ","ㄼ":"ㄹ","ㄽ":"ㄹ",
  "ㄾ":"ㄹ","ㄿ":"ㅂ","ㅀ":"ㄹ","ㅄ":"ㅂ","ㄲ":"ㄱ","ㅆ":"ㄷ",
  "ㅅ":"ㄷ","ㅈ":"ㄷ","ㅊ":"ㄷ","ㅋ":"ㄱ","ㅌ":"ㄷ","ㅍ":"ㅂ","ㅎ":"ㄷ"
};
const COMPLEX_LIAISON = {
  "ㄳ":["ㄱ","ㅅ"],"ㄵ":["ㄴ","ㅈ"],"ㄶ":["ㄴ","ㅎ"],"ㄺ":["ㄹ","ㄱ"],
  "ㄻ":["ㄹ","ㅁ"],"ㄼ":["ㄹ","ㅂ"],"ㄽ":["ㄹ","ㅅ"],"ㄾ":["ㄹ","ㅌ"],
  "ㄿ":["ㄹ","ㅍ"],"ㅀ":["ㄹ","ㅎ"],"ㅄ":["ㅂ","ㅅ"]
};
const ASPIRATED = {"ㄱ":"ㅋ","ㄷ":"ㅌ","ㅂ":"ㅍ","ㅈ":"ㅊ"};
const ASPIRATION_CODAS = new Set(["ㅎ","ㄶ","ㅀ"]);
const LIAISON_CODAS = new Set(["ㄱ","ㄲ","ㄴ","ㄷ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ"]);

function isVowelOnset(s) { return s && s.onset === "ㅇ"; }
function hasVowel(s) { return s && s.vowel; }

// Only local, explicitly defined patterns are applied. Morphology-dependent
// and cross-word rules are intentionally not inferred in this version.
export function applyPronunciation(input, boundaryMode = "independent") {
  const units = input.map(x => ({ ...x }));

  // A final consonant combines with a following ㅎ to form an aspirated onset.
  // Complex codas retain the sonorant part where standard pronunciation requires it.
  const CODA_BEFORE_H = {
    "ㄱ": ["", "ㅋ"], "ㄲ": ["", "ㅋ"], "ㅋ": ["", "ㅋ"], "ㄳ": ["", "ㅋ"], "ㄺ": ["ㄹ", "ㅋ"],
    "ㄷ": ["", "ㅌ"], "ㅅ": ["", "ㅌ"], "ㅆ": ["", "ㅌ"], "ㅊ": ["", "ㅌ"], "ㅌ": ["", "ㅌ"],
    "ㅈ": ["", "ㅊ"], "ㄵ": ["ㄴ", "ㅊ"],
    "ㅂ": ["", "ㅍ"], "ㅍ": ["", "ㅍ"], "ㅄ": ["", "ㅍ"], "ㄼ": ["ㄹ", "ㅍ"], "ㄿ": ["ㄹ", "ㅍ"]
  };
  const PALATALIZED_HYE0_FORMS = new Set(["갇혀", "닫혀", "묻혀", "굳혀", "받혀", "걷혀"]);
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || b.onset !== "ㅎ") continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;
    const originalCoda = a.coda;
    const change = CODA_BEFORE_H[originalCoda];
    if (change) {
      a.coda = change[0];
      b.onset = change[1];
      // ㄷ + 히 is pronounced 치 after aspiration and palatalization.
      if (originalCoda === "ㄷ" && b.vowel === "ㅣ") b.onset = "ㅊ";
      // In common -히어 contractions, ㄷ+ㅎ+ㅕ is also realized as ㅊ+ㅕ.
      // Keep this morphology-sensitive rule lexical so 맏형 remains [마텽].
      if (originalCoda === "ㄷ" && b.vowel === "ㅕ" && PALATALIZED_HYE0_FORMS.has(a.source + b.source)) {
        b.onset = "ㅊ";
      }
    }
  }

  // ㅎ coda aspiration before an obstruent.
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || !b.onset) continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;
    if (ASPIRATION_CODAS.has(a.coda) && ASPIRATED[b.onset]) {
      if (a.coda === "ㄶ") a.coda = "ㄴ";
      else if (a.coda === "ㅀ") a.coda = "ㄹ";
      else a.coda = "";
      b.onset = ASPIRATED[b.onset];
    }
  }

  // Liaison before a vowel-initial syllable.
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || !hasVowel(b) || !isVowelOnset(b)) continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;

    const complex = COMPLEX_LIAISON[a.coda];
    if (complex) {
      if (complex[1] === "ㅎ") {
        a.coda = "";
        b.onset = complex[0];
      } else {
        a.coda = complex[0];
        b.onset = (complex[1] === "ㄷ" && ["ㅣ","ㅑ","ㅕ","ㅛ","ㅠ"].includes(b.vowel)) ? "ㅈ"
          : (complex[1] === "ㅌ" && ["ㅣ","ㅑ","ㅕ","ㅛ","ㅠ"].includes(b.vowel)) ? "ㅊ"
          : complex[1];
      }
      continue;
    }
    if (a.coda === "ㅎ") {
      a.coda = "";
      continue;
    }
    if (LIAISON_CODAS.has(a.coda)) {
      b.onset = a.coda === "ㄷ" && ["ㅣ","ㅑ","ㅕ","ㅛ","ㅠ"].includes(b.vowel) ? "ㅈ"
        : a.coda === "ㅌ" && ["ㅣ","ㅑ","ㅕ","ㅛ","ㅠ"].includes(b.vowel) ? "ㅊ"
        : a.coda;
      a.coda = "";
    }
  }

  // Neutralize codas that remain in syllable-final position.
  for (const unit of units) {
    if (unit.coda) unit.coda = SIMPLE_CODA[unit.coda] ?? unit.coda;
  }

  // Liquid assimilation and nasalization before ㄹ within one eojeol.
  // ㄱ/ㄷ/ㅂ + ㄹ -> ㅇ/ㄴ/ㅁ + ㄴ (e.g. 막론, 협력).
  // ㄴ + ㄹ and ㄹ + ㄴ -> ㄹ + ㄹ (e.g. 신라, 난로).
  // Keep this pass inside the current word boundary; do not infer cross-word sandhi.
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || !b.onset) continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;

    if (b.onset === "ㄹ" && ["ㄱ", "ㄷ", "ㅂ"].includes(a.coda)) {
      a.coda = a.coda === "ㄱ" ? "ㅇ" : a.coda === "ㄷ" ? "ㄴ" : "ㅁ";
      b.onset = "ㄴ";
      continue;
    }

    if (a.coda === "ㄴ" && b.onset === "ㄹ") {
      a.coda = "ㄹ";
      b.onset = "ㄹ";
      continue;
    }

    if (a.coda === "ㄹ" && b.onset === "ㄴ") {
      b.onset = "ㄹ";
    }
  }

  // Nasal assimilation: ㄱ/ㄷ/ㅂ + ㄴ/ㅁ.
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || !b.onset) continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;
    if (["ㄴ","ㅁ"].includes(b.onset)) {
      if (a.coda === "ㄱ") a.coda = "ㅇ";
      if (a.coda === "ㄷ") a.coda = "ㄴ";
      if (a.coda === "ㅂ") a.coda = "ㅁ";
    }
  }

  // Conservative tensification after selected obstruent codas.
  for (let i = 0; i < units.length - 1; i++) {
    const a = units[i], b = units[i + 1];
    if (!a.coda || !b.onset) continue;
    if (boundaryMode === "independent" && a.wordId !== b.wordId) continue;
    const tense = { "ㄱ":"ㄲ", "ㄷ":"ㄸ", "ㅂ":"ㅃ", "ㅅ":"ㅆ", "ㅈ":"ㅉ" };
    if (["ㄱ","ㄷ","ㅂ"].includes(a.coda) && tense[b.onset]) b.onset = tense[b.onset];
  }
  return units;
}

export function normalizeSyllables(text, boundaryMode = "independent") {
  const parts = text.match(/\s+|[^\s]+/gu) ?? [];
  let wordId = 0;
  const result = [];
  for (const part of parts) {
    if (/^\s+$/u.test(part)) {
      result.push(...Array.from(part, raw => ({ raw })));
      wordId++;
    } else {
      const decomposed = decompose(part).map(x => ({ ...x, wordId }));
      result.push(...applyPronunciation(decomposed, boundaryMode));
    }
  }
  return result;
}
