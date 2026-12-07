// Approximate Italian syllable nuclei. Orthographic stress is often unmarked.
const EXCEPTIONS: Readonly<Record<string, number>> = {
  io: 2, mio: 2, mia: 2, miei: 1, tuo: 2, tua: 2, suo: 2, sua: 2,
  via: 2, zio: 2, zia: 2, dio: 2, idea: 3, poesia: 4, poeta: 3,
  paura: 3, paese: 3, aereo: 4, aiuola: 3, buio: 2, viaggio: 2,
  scienza: 2, coscienza: 3, giardino: 3, cielo: 2, acqua: 2,
  quiete: 2, guerra: 2, guida: 2, lingua: 2, guaio: 2,
};
const VOWEL = /[aeiouàèéìòóù]/;
const WEAK = /[iu]/;

export function countItalianSyllables(raw: string): number {
  // The apostrophe does not add a syllable to a consonantal prefix.
  const parts = raw.split("'");
  let count = 0;
  for (const part of parts) {
    if (!VOWEL.test(part)) continue;
    const known = EXCEPTIONS[part];
    if (known !== undefined) { count += known; continue; }
    const w = part.replace(/qu(?=[aeiouàèéìòóù])/g, "qw")
      .replace(/([cg])i(?=[aouàòù])/g, "$1j");
    let prev = "";
    for (const c of w) {
      if (!VOWEL.test(c)) { prev = ""; continue; }
      if (!prev || prev === c || /[ìù]/.test(prev + c) || (!WEAK.test(prev) && !WEAK.test(c))) count++;
      prev = c;
    }
  }
  return Math.max(1, count);
}
