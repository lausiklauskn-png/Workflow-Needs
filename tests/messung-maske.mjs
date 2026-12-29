/* Zufallsreihe zum Bauauftrag: lauter verschiedene erfundene Vorgänge mit Personen, Anschriften und Nummern im freien Text (29.12.2026).
   Der Sollwert kommt aus dem Erzeuger: Was er als Person oder Anschrift hineinschreibt, darf nicht lesbar im Auftrag stehen; gewöhnliche Sätze müssen
   lesbar bleiben; und kein Auftrag darf ohne Not angehalten werden.
     node tests/messung-maske.mjs [Anzahl] [Startzahl]     OHNE=1 rechnet ohne die Maske (Stand vor dem 29.12.2026), nur zum Vergleich
   Rückgabe 0 = nichts lesbar außerhalb der benannten Grenzen, nichts unnötig angehalten · 1 = rot */
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const WURZEL = join(dirname(fileURLToPath(import.meta.url)), ".."), require = createRequire(import.meta.url), laut = console.log; console.log = () => {};
for (const f of ["modules/25_pseudonym.js", "assets/kern/geld.js", "assets/daten/bausteine.js", "assets/daten/markt.js", "assets/kern/bedarf.js", "assets/kern/rahmen.js", "assets/kern/rechnen.js", "assets/kern/fassungen.js", "assets/kern/aussen.js", "assets/kern/bauauftrag.js"]) require(join(WURZEL, f));
await import(pathToFileURL(join(WURZEL, "assets/maske-laden.mjs")).href); console.log = laut;
const WN = globalThis.WN, P = globalThis.SbkimPseudonym, N = Number(process.argv[2]) || 500, START = Number(process.argv[3]) || 1;
if (process.env.OHNE) WN.maske = (_p, t, _n, m) => ({ text: t, map: m });
let saat = START * 7919; const zufall = () => { saat = (saat + 0x6D2B79F5) | 0; let t = Math.imul(saat ^ (saat >>> 15), 1 | saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const eins = (l) => l[Math.floor(zufall() * l.length)], ganz = (a, b) => a + Math.floor(zufall() * (b - a + 1));
const VOR = "Zoraya Henrik Swantje Ayşe Jorin Levke Oke Tjark Silke Mara Ole Fenna Hauke Ilva Bente Momme".split(" "), VN = "Quen Achter Oster Moos Korn Birken Sand Fenn Pustel Lüt Deich Harms Wester Kratz".split(" "), HN = "delin kirch loh kamp feld brink moor bach horst husen dorp mann".split(" ");
const STRASSE = "Lindenweg Birkenstraße Mühlenweg Deichstraße Hafenkamp Kirchgang".split(" "), ORT = "Kiel Husum Beispielstadt Nordheim Flensburg".split(" ");
const person = () => ({ v: eins(VOR), n: eins(VN) + eins(HN) });
const SAETZE = ["Rechnungen schreiben und versenden", "Zeiterfassung mit Export nach Excel", "Belege per Foto erfassen", "Klassenbuch und Klasse 3a pflegen", "Keine Live-Abfrage von Preisen", "Angebot in weniger als zehn Minuten", "Lagerbestand auf dem Handy sehen", "Mahnungen gehen nie von selbst hinaus"];
const MUSTER = [
  (p) => [`klärt Frau ${p.v} ${p.n}`, [p.v, p.n]], (p) => [`Rückfragen an Herrn ${p.n}`, [p.n]], (p) => [`Ansprechpartner: ${p.v} ${p.n}`, [p.v, p.n]], (p) => [`Meister: Herr ${p.v} ${p.n}`, [p.v, p.n]],
  (p) => [`Name – Aufgabe\n${p.v} ${p.n} – Lager`, [p.v, p.n]], (p) => [`Nachname, Vorname – Team\n${p.n}, ${p.v} – 2`, [p.v, p.n]], (p) => [`Kontakt ${p.v} ${p.n}, Tel. 04321 ${ganz(100000, 999999)}`, [p.v, p.n]],
  () => { const s = eins(STRASSE), h = ganz(1, 99), plz = ganz(20000, 25999), o = eins(ORT); return [`Abholen in ${s} ${h}, ${plz} ${o}`, [`${s} ${h}`, `${plz} ${o}`]]; },
  (p) => [`Freigabe durch Frau Dr. ${p.v} ${p.n}`, [p.v, p.n]],
  (p) => { const t = eins([" | ", "; ", " – ", "\t"]), nr = String(ganz(10000000, 99999999)), k = eins(["Kundennummer", "Kunden-Nr.", "Kundennr"]); return [`Name${t}${k}\n${p.v} ${p.n}${t}${nr}`, [p.v, p.n, nr]]; },
  // mehrere Nummern und Adressen in einem Text: danach muss der Name trotzdem verdeckt sein
  (p) => [`Tel. 04321 ${ganz(100000, 999999)}, mail${ganz(1, 99)}@beispiel.example, oder 0170 ${ganz(1000000, 9999999)}, buero@beispiel.example\nRückfragen an Frau ${p.v} ${p.n}`, [p.v, p.n, "beispiel.example"]],
];
const gesehen = new Set(); let n = 0, lesbar = 0, halt = 0, unleserlich = 0, rueck = 0; const zeigen = [];
while (n < N) {
  const v = WN.fassungen.neuerVorgang(1, { satzCent: 8000, ust: { modus: "regel", satz: 19 }, zeitraum: 24 }, "2026-12-29"), f = v.fassungen[0], geheim = [], saetze = [];
  const kp = person(); v.kunde.firma = zufall() < 0.15 ? eins(VOR) : `Werkstatt ${kp.n}`; if (zufall() < 0.6) { const a = person(); v.kunde.ansprechpartner = `${eins(["Frau", "Herr"])} ${a.v} ${a.n}`; geheim.push(a.v, a.n); }
  const leute = [person(), person()];
  for (let i = ganz(2, 5); i--;) {
    const p = eins(leute), [t, g] = eins(MUSTER)(p), s = eins(SAETZE); saetze.push(s); geheim.push(...g);
    WN.bedarf.eintragNeu(v, f.protokoll, eins([3, 4, 6, 8, 18]), zufall() < 0.5 ? `${s}${t.includes("\n") ? "\n" : ", "}${t}` : `${t}\n${s}`, zufall() < 0.3 ? { wer: `${p.v} ${p.n}` } : {});
    if (zufall() < 0.2) WN.bedarf.eintragNeu(v, f.protokoll, 4, `${eins(["Kunde: ", "Anschrift: ", "Name: ", "Rechnung an "])}${v.kunde.firma}\n${s}`, {});
    if (zufall() < 0.25 && g.includes(p.v)) WN.bedarf.eintragNeu(v, f.protokoll, 6, `${p.v} ${p.n} prüft ${ganz(2, 40)} Belege`, {});   // ohne Anrede und Beschriftung: nur, weil der Name schon bekannt ist
  }
  const schluessel = JSON.stringify([v.kunde, WN.bedarf.alleEintraege(f.protokoll).map((x) => x.e.text)]); if (gesehen.has(schluessel)) continue; gesehen.add(schluessel); n++;
  const r = WN.bauauftrag.erzeuge(v, null, f, {}, P);
  if (!r.ok) { halt++; if (zeigen.length < 8) zeigen.push("ANGEHALTEN " + r.grund + " " + r.fund + " | " + JSON.stringify(WN.bedarf.alleEintraege(f.protokoll).map((x) => x.e.text))); continue; }
  v.zuordnung = r.zuordnung; const zur = WN.bauauftrag.standAnwenden(WN.bauauftrag.einlesen(r.md, P).stand, f, v, P).fassung.protokoll, texte = (p) => JSON.stringify(WN.bedarf.alleEintraege(p).map((x) => [x.e.text, x.e.wer || ""]));
  if (texte(zur) !== texte(f.protokoll)) { rueck++; if (zeigen.length < 8) zeigen.push("RÜCKWEG " + texte(zur).slice(0, 500)); }
  const text = r.md.replace(/⟦[^⟧]*⟧/g, ""), g = [...new Set(geheim)].filter((x) => new RegExp("(?<![\\p{L}\\p{N}])" + x + "(?![\\p{L}\\p{N}])", "u").test(text));
  if (g.length) { lesbar++; if (zeigen.length < 8) zeigen.push("LESBAR " + g.join(", ") + " | " + (r.md.split("\n").find((z) => z.includes(g[0])) || "").slice(0, 260)); }
  const weg = saetze.filter((s) => !r.md.includes(s)); if (weg.length) { unleserlich++; if (zeigen.length < 8 && process.env.SAETZE) zeigen.push("SATZ VERDECKT " + weg[0] + " | " + (r.md.split("\n").find((z) => z.includes(weg[0].split(" ").pop())) || "").slice(0, 260)); }
}
console.log(zeigen.join("\n")); console.log(`${n} verschiedene Vorgänge · mit lesbarem Namen oder Anschrift ${lesbar} · unnötig angehalten ${halt} · Rückweg nicht gleich ${rueck} · gewöhnlicher Satz verdeckt ${unleserlich}`);
process.exit(lesbar || halt || rueck ? 1 : 0);
