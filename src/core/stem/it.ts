// Conservative Italian morphological heuristics; no external data or dependencies.
import type { StemProfile } from "./index";

const ELISION = /^(?:l|d|all|dall|dell|nell|sull|coll|un|quest|quell)'/;
export function italianLexicalWord(w: string): string {
  return w.replace(ELISION, "");
}

export function italianGerundBase(w: string): string {
  return italianLexicalWord(w).replace(/((?:ando|endo))(?:(?:me|te|se|ce|ve|glie)(?:lo|la|li|le|ne)|mi|ti|si|ci|vi|lo|la|li|le|ne|gli|le)$/, "$1");
}

const VERB = /(?:erebbero|irebbero|arebbero|eremmo|iremmo|aremmo|ereste|ireste|areste|eranno|iranno|aranno|eresti|iresti|aresti|avamo|evamo|ivamo|avano|evano|ivano|avate|evate|ivate|assero|essero|issero|erai|irai|arai|erà|irà|arà|erei|irei|arei|ando|endo|are|ere|ire|ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite|ava|eva|iva|avi|evi|ivi|avo|evo|ivo|asse|esse|isse|ammo|emmo|immo|arono|erono|irono)$/;
const KEEP = new Set(["quando", "secondo", "comando", "mondo", "fondo", "stupendo", "tremendo", "orrendo", "estate", "stato", "patate", "soldato", "mercato", "gelato", "prato", "fiato", "mente", "clemente", "demente", "veemente"]);

export function stemIt(w: string, profile: StemProfile): string {
  // Proper names retain their endings: Mario and Maria are distinct people.
  if (profile === "name") return w;
  let s = italianGerundBase(w);
  if (!/^[\p{L}]+$/u.test(s) || s.length < 4) return s;
  if (!KEEP.has(s) && s.endsWith("mente") && s.length >= 8) s = s.slice(0, -5);
  if (!KEEP.has(s)) {
    const m = VERB.exec(s);
    if (m && m.index >= 3) return s.slice(0, m.index);
  }
  if (s.length >= 4) s = s.replace(/[aeioàèéìòù]$/, "");
  return s;
}
