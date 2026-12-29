// Die Maske der Familienakte (vendor/maske/, byte-gleich mit Pin) für den Bauauftrag bereitstellen (29.12.2026).
// Die App läuft in klassischen Skripten, die Maske ist ein Modul: darum dieser Anschluss. Fehlt sie, entsteht kein Bauauftrag (assets/kern/bauauftrag.js).
import { maskieren, leckSuchen, MARKE } from "../vendor/maske/maske.mjs";

const WN = globalThis.WN = globalThis.WN || {};
/** Verdeckt einen Text. personen = bekannte Namen, map = Zuordnung Platzhalter → Klartext (wird nicht verändert). @returns {{text:string, map:object}} */
WN.maske = function (P, text, personen, map) {
  const r = maskieren(P, text, { personen, stellen: [] }, map, { eigenerDurchlauf: true });
  return { text: r.text.startsWith(MARKE) ? r.text.slice(MARKE.length).replace(/^\n/, "") : r.text, map: r.map };
};
/** Steht ein Klartext aus der Zuordnung noch als ganzes Wort im Text? */
WN.maske.leck = leckSuchen;
