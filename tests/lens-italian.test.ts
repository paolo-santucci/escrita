import { describe, expect, it } from "vitest";
import { segment } from "../src/core/markdown";
import { stem } from "../src/core/stem";
import { lensLang } from "../src/lens/lang";
import { analyze, measuresFor, type AnalyzeOptions } from "../src/lens/analyze";
import { parseLists, starterNote } from "../src/lens/lists";
import { readability, bandOf } from "../src/lens/readability";
import { syllables } from "../src/lens/syllables";
import { RULES } from "../src/lens/types";
import { presetForLanguage } from "../src/core/presets";
import { defaultsFor } from "../src/settings";

const options: AnalyzeOptions = {
  lang: "it", rules: new Set(RULES), echoWindow: 40, longSentence: 45,
  lists: parseLists("## Parole ricorrenti\na un tratto\n## Nomi\nElena\n## Ignora\nserenamente"),
  skipQuotes: true, quoteStyle: "curly", paragraphStyle: "blank",
};
const run = (text: string) => analyze(segment(text), options);

describe("Italian revision lens", () => {
  it("chooses Italian from locale or explicit setting", () => {
    for (const locale of ["it", "it-IT", "IT_it"]) expect(lensLang("auto", locale)).toBe("it");
    expect(lensLang("it", "en")).toBe("it");
    expect(lensLang("en", "it")).toBe("en");
    expect(lensLang("auto", "fr")).toBeNull();
  });
  it("recognizes inflection and elision without conflating proper names", () => {
    for (const family of [["camminare", "camminava", "camminando"], ["parlare", "parlavano", "parlato"], ["ragazzo", "ragazzi", "ragazza"], ["l’amore", "amori"]]) {
      expect(new Set(family.map(w => stem(w, "it"))).size).toBe(1);
    }
    expect(stem("Mario", "it", "name")).not.toBe(stem("Maria", "it", "name"));
    expect(stem("cane", "it")).not.toBe(stem("casa", "it"));
  });
  it("marks echoes, adverbs, gerunds and their enclitics, but not exceptions", () => {
    const text = "Camminava lentamente, camminando, leggendo e facendolo con cura. Quando il comando fu stupendo, Elena parlò serenamente con un uomo clemente.";
    const r = run(text);
    expect(r.matches.filter(m => m.rule === "echo").map(m => m.text)).toContain("camminando");
    expect(r.matches.filter(m => m.rule === "adverb").map(m => m.text)).toEqual(["lentamente"]);
    expect(r.matches.filter(m => m.rule === "gerund" && m.kind === "base").map(m => m.text)).toEqual(["camminando", "leggendo", "facendolo"]);
    expect(r.matches.some(m => m.rule === "gerund" && m.kind === "chain")).toBe(true);
    for (const m of r.matches.filter(m => m.kind === "base" && m.rule !== "long" && m.rule !== "crutch")) {
      expect(text.slice(m.from, m.to)).toBe(m.text);
    }
  });
  it("accepts Italian word lists and preserves existing headings", () => {
    expect(parseLists(starterNote("it")).crutch).toContain("a un tratto");
    expect(parseLists("## Names\nAnna\n## Ignora\nsempre\n## Vícios\nallora")).toEqual({ names: ["Anna"], ignore: ["sempre"], crutch: ["allora"] });
    expect(run("A un tratto Elena arrivò.").matches.filter(m => m.rule === "crutch")).toHaveLength(1);
  });
  it("counts representative Italian syllables", () => {
    for (const [word, count] of Object.entries({ casa: 2, lentamente: 4, acqua: 2, poesia: 4, paese: 3, aiuola: 3, "l’acqua": 2, città: 2, perché: 2 })) {
      expect(syllables(word, "it"), word).toBe(count);
    }
  });
  it("computes Gulpease using letters rather than syllables", () => {
    expect(readability(100, 5, 200, "it", 500)?.raw).toBe(54);
    expect(readability(100, 5, 400, "it", 500)?.raw).toBe(54);
    expect(readability(99, 5, 200, "it", 500)).toBeNull();
    expect(bandOf(80, "it")).toBe("veryEasy");
    expect(bandOf(60, "it")).toBe("easy");
    expect(bandOf(40, "it")).toBe("hard");
    expect(bandOf(39, "it")).toBe("veryHard");
  });
  it("uses only prose letters and words in whole notes and selections", () => {
    const sentence = "Casa casa casa casa casa casa casa casa casa casa.";
    const prose = Array(10).fill(sentence).join(" ");
    const text = "# Titolo\n\n" + prose + "\n\n%% commento nascosto %%\n\n" + prose;
    const md = segment(text);
    const r = analyze(md, options);
    expect(r.measures.words).toBe(200);
    expect(r.measures.readability?.raw).toBe(79);
    const from = text.indexOf(prose);
    const selected = measuresFor(r.pass, md, options, { from, to: from + prose.length });
    expect(selected.words).toBe(100);
    expect(selected.readability?.raw).toBe(79);
  });
  it("keeps Italian defaults and export independent of other locales", () => {
    expect(defaultsFor("it").chaptersFolder).toBe("Capitoli");
    expect(defaultsFor("en").chaptersFolder).toBe("Chapters");
    expect(presetForLanguage("it-IT").id).toBe("it");
    expect(presetForLanguage("it").contentsLabel).toBe("Indice");
    expect(presetForLanguage("en").id).toBe("shunn");
  });
});
