// Die Maske der Familienakte (vendor/maske/, byte-gleich mit Pin) für den Bauauftrag bereitstellen (29.12.2026).
// Die App läuft in klassischen Skripten, die Maske ist ein Modul: darum dieser Anschluss. Fehlt sie, entsteht kein Bauauftrag (assets/kern/bauauftrag.js).
import { maskieren, leckSuchen, listeMitTrenner, MARKE } from "../vendor/maske/maske.mjs";

const WN = globalThis.WN = globalThis.WN || {};
/** Verdeckt einen Text. personen = bekannte Namen, map = Zuordnung Platzhalter → Klartext (wird nicht verändert). @returns {{text:string, map:object}} */
WN.maske = function (P, text, personen, map) {
  const liste = listeMitTrenner(text), r = maskieren(P, text, { personen: [...personen, ...liste.filter((n) => /\s/.test(n))], stellen: [] }, map);
  if (r.schonPseudonymisiert) throw new Error("nicht verdeckt");
  return { text: r.text.startsWith(MARKE) ? r.text.slice(MARKE.length).replace(/^\n/, "") : r.text, map: r.map };
};
/** Steht ein Klartext aus der Zuordnung noch als ganzes Wort im Text? */
WN.maske.leck = leckSuchen;
