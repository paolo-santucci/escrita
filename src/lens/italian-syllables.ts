// Approximate Italian syllable nuclei. Orthographic stress is often unmarked.
const EXCEPTIONS: Readonly<Record<string, number>> = {
  io: 2, mio: 2, mia: 2, miei: 1, tuo: 2, tua: 2, suo: 2, sua: 2,
  via: 2, zio: 2, zia: 2, dio: 2, idea: 3, poesia: 4, poeta: 3,
  paura: 3, paese: 3, aereo: 4, aiuola: 3, buio: 2, viaggio: 2,
  scienza: 2, coscienza: 3, giardino: 3, cielo: 2, acqua: 2,
  quiete: 2, guerra: 2, guida: 2, lingua: 2, guaio: 2,
  // Unmarked stressed i before a final vowel splits the syllable: Ma-rì-a,
  // Lu-cì-a, bu-gì-a, far-ma-cì-a. A suffix rule would also break storia,
  // spiaggia and camicia, so this stays an exact, small set.
  maria: 3, marie: 3, lucia: 3, lucie: 3, bugia: 3, bugie: 3,
  magia: 3, magie: 3,
  farmacia: 4, farmacie: 4, energia: 4, energie: 4,
  allegria: 4, allegrie: 4, nostalgia: 4, nostalgie: 4,
};
const VOWEL = /[aeiouàèéìòóù]/;
const WEAK = /[iu]/;

export function countItalianSyllables(raw: string): number {
  // The apostrophe does not add a syllable to a consonantal prefix.
  const parts = raw.split("'");
  let count = 0;
  for (const part of parts) {
    if (!VOWEL.test(part)) continue;
    const known = Object.prototype.hasOwnProperty.call(EXCEPTIONS, part) ? EXCEPTIONS[part] : undefined;
    if (known !== undefined) { count += known; continue; }
    const w = part.replace(/qu(?=[aeiouàèéìòóù])/g, "qw")
      .replace(/([cg])i(?=[aouàòù])/g, "$1j");
    const chars = [...w];
    let prev = "";
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (!VOWEL.test(c)) { prev = ""; continue; }
      const next = chars[i + 1];
      // A strong vowel + i/u + vowel is normally a syllable break before the
      // glide: pa-io, no-ia, o-pe-ra-io. Without this, triphthong-looking
      // sequences undercount. True triphthongs are rare and stay in EXCEPTIONS.
      if (prev && !WEAK.test(prev) && WEAK.test(c) && next !== undefined && VOWEL.test(next)) {
        count++;
        prev = c;
        continue;
      }
      if (!prev || prev === c || /[ìù]/.test(prev + c) || (!WEAK.test(prev) && !WEAK.test(c))) count++;
      prev = c;
    }
  }
  return Math.max(1, count);
}
