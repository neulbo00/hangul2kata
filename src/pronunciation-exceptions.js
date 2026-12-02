// Lexical exceptions to the general ㄴ+ㄹ -> ㄹ+ㄹ rule in
// Korean Standard Pronunciation Rule 20. Keep these separate from user
// katakana-reading dictionaries: these entries control pronunciation only.
const LIQUIDIZATION_EXCEPTIONS = new Set([
  "의견란",
  "임진란",
  "생산량",
  "결단력",
  "공권력",
  "동원령",
  "상견례",
  "횡단로",
  "이원론",
  "입원료",
  "구근류"
]);

// Match the same particle endings recognized by the converter so a listed
// exception remains active when an ordinary particle is attached.
const PARTICLE_SUFFIXES = [
  "께서", "에서", "으로", "하고", "께", "이", "가", "은", "는", "을", "를",
  "과", "와", "도", "만", "의", "에", "로", "랑", "며"
].sort((a, b) => b.length - a.length);

function trimEdgePunctuation(value) {
  return value
    .replace(/^[\p{P}\p{S}]+/u, "")
    .replace(/[\p{P}\p{S}]+$/u, "");
}

export function isLiquidizationException(token) {
  let candidate = trimEdgePunctuation(token);
  if (LIQUIDIZATION_EXCEPTIONS.has(candidate)) return true;

  while (candidate) {
    const suffix = PARTICLE_SUFFIXES.find((particle) =>
      candidate.length > particle.length && candidate.endsWith(particle)
    );
    if (!suffix) return false;
    candidate = candidate.slice(0, -suffix.length);
    if (LIQUIDIZATION_EXCEPTIONS.has(candidate)) return true;
  }

  return false;
}
