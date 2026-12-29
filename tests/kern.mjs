/* Proben ohne Browser — Rechnung, Fassungen, Whitelist, Bauauftrag, Pins.
   node tests/kern.mjs · Rückgabe 0 = grün, 1 = rot. Jede Zusicherung hat einen
   eigenen Namen; die Gegenprobe (tests/gegenprobe.sh) sucht genau diese Namen. */
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const stumm = console.log; console.log = () => {};
for (const f of ["modules/25_pseudonym.js", "assets/kern/geld.js", "assets/daten/bausteine.js", "assets/daten/markt.js",
  "assets/kern/bedarf.js", "assets/kern/rahmen.js", "assets/kern/rechnen.js", "assets/kern/fassungen.js", "assets/kern/aussen.js",
  "assets/kern/bauauftrag.js", "assets/schluesseltresor.js", "assets/kern/sicherung.js", "assets/kern/uebergabe.js", "assets/kern/mail.js", "assets/daten/beispiel.js", "assets/daten/beispiel-tomys.js", "assets/daten/beispiel-psb.js", "assets/daten/beispiel-alis.js", "assets/daten/beispiel-eigene.js", "assets/daten/beispiel-unterschriften.js", "assets/daten/beispiel-tomys-gesamt.js", "assets/daten/beispiel-familienakte.js", "assets/daten/beispiel-bookledgerpro.js", "assets/daten/beispiel-workflowpdfpro.js", "assets/daten/beispiel-privatebrainpro.js", "assets/daten/beispiel-proverbund.js", "assets/daten/beispiel-rezeptbuch.js", "assets/daten/beispiel-mixarium.js", "assets/daten/beispiel-mixariumpage.js", "assets/daten/beispiel-calculate.js", "assets/daten/beispiel-kimsync.js", "assets/daten/beispiel-workflohpage.js", "assets/daten/beispiel-dateiorganizer.js", "assets/daten/beispiel-needs.js", "assets/daten/beispiel-toolpoint.js", "assets/daten/beispiel-rahmen.js", "assets/texte.js", "tests/pruefer-formate.js", "tests/pruefer-mail.js"]) {
  require(join(WURZEL, f));
}
await import(pathToFileURL(join(WURZEL, "assets/maske-laden.mjs")).href);
console.log = stumm;
const WN = globalThis.WN, P = globalThis.SbkimPseudonym, PM = globalThis.PrueferMail;
const R = WN.rechnen, F = WN.fassungen, BD = WN.bedarf, BA = WN.bauauftrag, A = WN.aussen;

let gruen = 0, rot = 0;
function ok(name, wahr, mehr) {
  if (wahr) gruen++;
  else { rot++; console.log("ROT  " + name + (mehr !== undefined ? "  — " + (typeof mehr === "string" ? mehr : JSON.stringify(mehr)) : "")); }
}
const sha = (p) => createHash("sha256").update(readFileSync(join(WURZEL, p))).digest("hex");
const EINST = { satzCent: 8000, ust: { modus: "regel", satz: 19 }, zeitraum: 24 };
const kopie = (x) => JSON.parse(JSON.stringify(x));
function vorgang(einst) { return F.neuerVorgang(7, einst || EINST, "2026-10-07"); }
function bs(v, f, katalog, groesse, extra) {
  const b = Object.assign({ id: BD.neueKennung(v, "K"), katalog, name: "", menge: 1, groesse, faktoren: [], deckt: [] }, extra || {});
  f.umfang.bausteine.push(b); return b;
}
function ohneZuschlag(f) { f.umfang.firmenanpassung = { von: 0, bis: 0 }; f.umfang.abstimmungPct = 0; f.umfang.pufferPct = 0; }

/* ── PINS (byte-1:1-Kopien) ── */
const MODUL25_SHA = "8c3092babee80b8fce2c6607cc4c8ced4bbef4addf31a5f0f3de6ba5c92c2ad7"; // Sage-Protokol src/modules/25_pseudonym.js (df54f0c)
const INSTALLIEREN_SHA = "e0644084e2e72773608633190a3e5ed287f93d88f438e7473f03c765c7f873c3"; // Sage-Protokol assets/installieren.js (PR #1153)
const PRUEFERMAIL_SHA = "cdf3ca7881bfa68763a2c0be7436d35a65bea4dbd03f606e02eaec5c613632d7"; // Sende-Pruefer assets/pruefer-mail.js (78dde3d), nur für die Probe
ok("PIN: Modul 25 ist byte-gleich mit Sage", sha("modules/25_pseudonym.js") === MODUL25_SHA, sha("modules/25_pseudonym.js"));
ok("PIN: installieren.js ist byte-gleich mit Sage", sha("assets/installieren.js") === INSTALLIEREN_SHA);
const TRESOR_SHA = "eaed30e8f3921835a3f58b69f89d9b008831f69f164ad1dfec630fa43161f666"; // Sende-Pruefer assets/schluesseltresor.js (74af186, aus kim-hub-company 1a4528d)
ok("PIN: schluesseltresor.js ist byte-gleich mit dem Sende-Prüfer", sha("assets/schluesseltresor.js") === TRESOR_SHA);
/* pdf.js für die 👁 Ansicht: byte-gleich aus dem Auslieferungsprüfer, nur mit isEvalSupported:false (CVE-2024-4367) */
const PDFJS_SHA = { "vendor/pdfjs/pdf.min.js": "978fd1b2d134a98e98966186a97777bebf87d8e770dadab1ece3687e21a5aa6c", "vendor/pdfjs/pdf.worker.min.js": "38cde5311957b86bc3669f93e7d2566de333a90055ed6635bef60d9bf00e96f2" };
ok("PIN: pdf.js ist byte-gleich mit dem Auslieferungsprüfer (3.11.174)", Object.entries(PDFJS_SHA).every(([f, h]) => sha(f) === h));
ok("PDFJS: die App öffnet PDFs nur mit isEvalSupported: false", /getDocument\(\{ data: new Uint8Array\(r\[1\]\), isEvalSupported: false \}\)/.test(readFileSync(join(WURZEL, "assets/app.js"), "utf8")));
ok("PDFJS: nicht im Installations-Vorrat (1,5 MB), aber in THIRD_PARTY.md genannt", !/vendor\/pdfjs/.test(readFileSync(join(WURZEL, "sw.js"), "utf8")) && /PDF\.js 3\.11\.174/.test(readFileSync(join(WURZEL, "THIRD_PARTY.md"), "utf8")));
/* E-Mail lesen für die Ansicht (assets/kern/mail.js) */
{
  const M = WN.mail;
  const roh = ["From: =?utf-8?B?SsO8cmdlbiBCZWlzcGllbA==?= <j@x.example>", "To: a@x.example", "Subject: =?utf-8?Q?Gr=C3=BC=C3=9Fe_aus?=", "  =?utf-8?Q?_M=C3=BCnchen?=",
    "MIME-Version: 1.0", 'Content-Type: multipart/mixed; boundary="AAA"', "", "--AAA", 'Content-Type: multipart/alternative; boundary="BBB"', "", "--BBB",
    "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: quoted-printable", "", "Sch=C3=B6ne Gr=C3=BC=C3=9Fe=", " und mehr", "--BBB",
    "Content-Type: text/html; charset=utf-8", "", "<p>HTML <script>alert(1)</script></p>", "--BBB--", "--AAA",
    'Content-Type: application/pdf; name="Rechnung.pdf"', "Content-Disposition: attachment; filename*=utf-8''R%C3%BCckfrage.pdf", "Content-Transfer-Encoding: base64", "",
    Buffer.from("%PDF-1.4 test").toString("base64"), "--AAA--", ""].join("\r\n");
  const m = M.lesen(roh);
  ok("MAIL: Kopf mit RFC 2047 (B und Q, gefaltet)", m.kopf.von === "Jürgen Beispiel <j@x.example>" && m.kopf.betreff === "Grüße aus München", m.kopf);
  ok("MAIL: Text aus quoted-printable, Zeichensatz UTF-8, text/plain hat Vorrang vor HTML", m.text === "Schöne Grüße und mehr", m.text);
  ok("MAIL: Anhang mit Namen nach RFC 2231, Bytes genau", m.anhaenge.length === 1 && m.anhaenge[0].name === "Rückfrage.pdf" && Buffer.from(m.anhaenge[0].bytes).toString() === "%PDF-1.4 test", m.anhaenge.map((a) => a.name));
  const nurHtml = M.lesen("Subject: x\r\nContent-Type: text/html; charset=utf-8\r\n\r\n<p>Hallo<br>Welt</p><script>boese()</script>");
  ok("MAIL: nur HTML → als Text ohne Tags und ohne Skript", nurHtml.text === "Hallo\nWelt" && !/boese|<script/.test(nurHtml.text), nurHtml.text);
  const bsp = M.lesen(readFileSync(join(WURZEL, "beispiele/tomys-gesamt/Anfrage-Tomys-Hub.eml")).toString("latin1"));
  ok("MAIL: Beispiel-Mail — Bild-Anhang kommt Byte für Byte heraus", bsp.anhaenge.length === 1 && bsp.anhaenge[0].typ === "image/jpeg" && Buffer.from(bsp.anhaenge[0].bytes).equals(readFileSync(join(WURZEL, "beispiele/tomys-gesamt/Auftragszettel-Papier.jpg"))));
}
ok("PIN: pruefer-mail.js (Probe) ist byte-gleich mit dem Sende-Prüfer", sha("tests/pruefer-mail.js") === PRUEFERMAIL_SHA);
ok("PIN: die App trägt keine eigenen Muster (kein find/pseudonymize-Nachbau)", !/new RegExp\([^)]*@/.test(readFileSync(join(WURZEL, "assets/kern/bauauftrag.js"), "utf8")));

/* ── GELD ── */
ok("GELD: „1.234,56“ → 123456 Cent", WN.geld.parseEuroToCents("1.234,56") === 123456);
ok("GELD: „80“ → 8000 Cent", WN.geld.parseEuroToCents("80") === 8000);
ok("GELD: Verteilen ergibt genau die Summe", WN.geld.verteile(1000, [1, 1, 1]).reduce((a, b) => a + b, 0) === 1000);

/* ── RECHNUNG und SATZ-EBENEN ── */
{
  const v = vorgang(); const f = F.aktuelle(v); ohneZuschlag(f);
  ok("SATZ: neuer Vorgang übernimmt die Vorgabe 80 €", f.satzCent === 8000);
  const b = bs(v, f, "seite", "klein", { manuell: { von: 10, bis: 10 } });
  let s = R.schaetze(f);
  ok("SATZ: 80 € × 10 h = 80 000 Cent", s.kostenVon === 80000 && s.kostenBis === 80000, [s.kostenVon, s.kostenBis]);
  f.satzCent = 6500; s = R.schaetze(f);
  ok("SATZ: Vorgangs-Satz gilt (65 € × 10 h = 65 000 Cent)", s.kostenVon === 65000, s.kostenVon);
  b.satzCent = 9000; s = R.schaetze(f);
  ok("SATZ: Baustein-Satz gewinnt über den Vorgangs-Satz", s.kostenVon === 90000, s.kostenVon);
  ok("SATZ: Rechenweg nennt den eigenen Satz", s.zeilen[0].weg.some((w) => w.art === "satz" && w.eigen && w.satzCent === 9000));
  const einst = kopie(EINST); const v2 = F.neuerVorgang(8, einst, "2026-10-07");
  einst.satzCent = 9900;
  ok("SATZ: Vorgabe ändern lässt bestehende Vorgänge unverändert", F.aktuelle(v2).satzCent === 8000);
}
{
  const v = vorgang(); const f = F.aktuelle(v); ohneZuschlag(f);
  const b = bs(v, f, "seite", "klein");
  const k = R.katalogVon(null, "seite");
  let z = R.schaetze(f).zeilen[0];
  ok("RECHNUNG: Spanne × Menge − Wiederverwendung", z.von === k.spannen.klein[0] * (1 - k.wv) && z.bis === k.spannen.klein[1] * (1 - k.wv), [z.von, z.bis]);
  b.menge = 2; b.faktoren = ["offline"];
  z = R.schaetze(f).zeilen[0];
  ok("RECHNUNG: Faktoren werden multipliziert", Math.abs(z.von - k.spannen.klein[0] * 2 * (1 - k.wv) * 1.15) < 1e-9, z.von);
  b.manuell = { von: 3, bis: 4 };
  z = R.schaetze(f).zeilen[0];
  ok("RECHNUNG: Überschreiben gewinnt", z.von === 3 && z.bis === 4 && z.manuell);
  delete b.manuell;
  z = R.schaetze(f).zeilen[0];
  ok("RECHNUNG: ↺ zurück zur Vorgabe", !z.manuell && z.von !== 3);
  b.menge = 1; b.faktoren = []; b.manuell = { von: 1.25, bis: 1.25 };
  z = R.schaetze(f).zeilen[0];
  ok("RECHNUNG: Stunden bleiben ungerundet (1,25 h)", z.von === 1.25);
  ok("RECHNUNG: Cent einmal gerundet (1,25 h × 80 € = 10 000)", z.kostenVon === 10000);
  const u = bs(v, f, null, null, { name: "Warenwirtschaftssystem" });
  const s = R.schaetze(f);
  ok("RECHNUNG: unbekannter Baustein ist „noch nicht geschätzt“, keine Zahl", !s.zeilen[1].geschaetzt && s.offen.includes(u.id) && s.zeilen[1].kostenBis === 0);
  u.groesse = "mittel";
  ok("RECHNUNG: mit Größe wird er geschätzt (Vorlage „neu“)", R.schaetze(f).zeilen[1].geschaetzt);
}
{
  const v = vorgang(); const f = F.aktuelle(v);
  bs(v, f, "seite", "klein", { manuell: { von: 10, bis: 20 } });
  f.umfang.firmenanpassung = { von: 2, bis: 4 }; f.umfang.abstimmungPct = 15; f.umfang.pufferPct = 20;
  const s = R.schaetze(f);
  ok("ZUSCHLAG: Abstimmung 15 % und Puffer 20 % der Summe (inkl. Firmenanpassung)",
    Math.abs(s.stundenVon - 12 * 1.35) < 1e-9 && Math.abs(s.stundenBis - 24 * 1.35) < 1e-9, [s.stundenVon, s.stundenBis]);
}

/* ── KOSTEN-NUTZEN ── */
function knFall(nutzenA, nutzenB) {
  const v = vorgang(); const f = F.aktuelle(v); ohneZuschlag(f);
  const p = f.protokoll;
  const e1 = BD.eintragNeu(v, p, 6, "A"); e1.prio = "muss"; e1.nutzen = { stundenMonat: null, euroMonat: nutzenA, text: "" };
  const e2 = BD.eintragNeu(v, p, 6, "B"); e2.prio = "kann"; e2.nutzen = { stundenMonat: null, euroMonat: nutzenB, text: "" };
  bs(v, f, "seite", "klein", { manuell: { von: 10, bis: 10 }, deckt: [e1.id] }); // 800 €
  bs(v, f, "liste", "klein", { manuell: { von: 10, bis: 10 }, deckt: [e2.id] }); // 800 €
  return R.kostenNutzen(f, R.schaetze(f), 24);
}
{
  let kn = knFall(100, 10); // A: 2400 € > 800 € · B: 240 € < 800 €
  ok("GRENZE: Linie vor dem ersten Baustein, dessen Kosten den Nutzen übersteigen", kn.grenze === 1 && kn.zeilen[1].ueber && !kn.zeilen[0].ueber, kn);
  kn = knFall(10, 100); // A (Muss) 240 € < 800 € → Linie schon bei A
  ok("GRENZE: andere Richtung — Muss-Baustein mit kleinem Nutzen zieht die Linie nach oben", kn.grenze === 0, kn.grenze);
  kn = knFall(100, 100);
  ok("GRENZE: keine Linie, wenn alles sich rechnet", kn.grenze === -1);
  kn = knFall(null, 10);
  ok("GRENZE: fehlender Nutzen → „nicht angegeben“ (null), nie 0", kn.zeilen[0].nutzenMonat === null && kn.zeilen[0].nutzenZeitraum === null && !kn.zeilen[0].ueber);
  ok("GRENZE: Muss vor Kann", kn.zeilen[0].prio === "muss");
}

/* ── UMSATZSTEUER ── */
{
  const pos = [{ nettoCent: 100000 }, { nettoCent: 33333, ermaessigt: true }];
  const p19 = R.ust(pos, { modus: "p19" });
  ok("UST: § 19 → kein USt-Betrag", p19.p19 && p19.ust === 0 && p19.zeilen.length === 0 && p19.brutto === p19.netto);
  const r = R.ust(pos, { modus: "regel", satz: 19 });
  ok("UST: Netto + USt = Brutto auf den Cent", r.netto + r.ust === r.brutto && r.zeilen.length === 2 && r.zeilen[0].ust === 19000 && r.zeilen[1].ust === 2333, r);
  const v = vorgang(); const f = F.aktuelle(v);
  F.unterschreiben(v, f, { modus: "regel", satz: 19 }, "2026-10-07");
  ok("UST: unterschriebene Fassung behält ihren Satz nach einem Wechsel", F.ustVon(f, { modus: "p19" }).modus === "regel");
  ok("FASSUNG: unterschriebene Fassung ist nicht bearbeitbar", !F.bearbeitbar(v, f));
}

/* ── FASSUNGEN und VERGLEICH ── */
{
  const v = vorgang(); const f1 = F.aktuelle(v);
  const e = BD.eintragNeu(v, f1.protokoll, 6, "Eine Seite");
  const seite = bs(v, f1, "seite", "klein", { deckt: [e.id] });
  const news = bs(v, f1, null, "klein", { name: "Newsletter" });
  const fest = bs(v, f1, "liste", "klein");
  ok("FASSUNG: neue Fassung verlangt einen Anlass", !F.neueFassung(v, { anlass: "", von: "kunde" }).ok);
  ok("FASSUNG: neue Fassung verlangt „von wem“", !F.neueFassung(v, { anlass: "x", von: "" }).ok);
  const f2 = F.neueFassung(v, { anlass: "zweite Seite", von: "kunde" }).fassung;
  f2.umfang.bausteine.find((b) => b.id === seite.id).menge = 2;
  f2.umfang.bausteine = f2.umfang.bausteine.filter((b) => b.id !== news.id);
  const neu = bs(v, f2, "lager", "mittel");
  const vg = F.vergleich(f1, f2);
  const akt = Object.fromEntries(vg.bausteine.map((x) => [x.id, x.aktion]));
  ok("VERGLEICH: +1 Seite → ANPASSEN", akt[seite.id] === "ANPASSEN", akt);
  ok("VERGLEICH: neuer Baustein → NEU BAUEN", akt[neu.id] === "NEU BAUEN");
  ok("VERGLEICH: entfallener Baustein → ENTFERNEN", akt[news.id] === "ENTFERNEN");
  ok("VERGLEICH: Rest → UNVERÄNDERT", akt[fest.id] === "UNVERÄNDERT");
  ok("KENNUNG: Bedarf-Kennungen bleiben über Fassungen gleich", BD.alleEintraege(f2.protokoll).map((x) => x.e.id).join() === BD.alleEintraege(f1.protokoll).map((x) => x.e.id).join());
  ok("KENNUNG: Kennungen bleiben über Fassungen gleich", f2.umfang.bausteine[0].id === f1.umfang.bausteine[0].id && neu.id === "K-04", neu.id);
  BD.eintragNeu(v, f2.protokoll, 1, "x");
  f2.protokoll.bereiche[1].eintraege = [];
  const e3 = BD.eintragNeu(v, f2.protokoll, 1, "y");
  ok("KENNUNG: eine entfernte Kennung wird nie wieder vergeben", e3.id === "B-03", e3.id);
  const f3 = F.neueFassung(v, { anlass: "weniger", von: "kunde" }).fassung;
  f3.umfang.bausteine = f3.umfang.bausteine.filter((b) => b.id !== neu.id);
  const vg3 = F.vergleich(f2, f3);
  ok("VERGLEICH: der Preis kann sinken", vg3.summe.kostenNeu[1] < vg3.summe.kostenAlt[1]);
  neu.groesse = null;
  ok("VERGLEICH: Baustein ohne Zahl → NOCH NICHT GESCHÄTZT", F.vergleich(f1, f2).bausteine.find((x) => x.id === neu.id).aktion === "NOCH NICHT GESCHÄTZT");
  const f4 = F.neueFassung(v, { anlass: "Satz", von: "betrieb" }).fassung;
  f4.satzCent = 7000;
  const vg4 = F.vergleich(f3, f4);
  ok("VERGLEICH: Satzänderung steht als eigene Zeile, nicht als Arbeit", vg4.satz && vg4.satz.alt === 8000 && vg4.satz.neu === 7000 && vg4.satz.effektCent < 0 && vg4.satz.arbeitCent === 0, vg4.satz);
}

/* ── WHITELIST (§ 4b, § 6) ── */
{
  const v = vorgang(); const f = F.aktuelle(v);
  BD.eintragNeu(v, f.protokoll, 1, "sichtbar-eins");
  BD.eintragNeu(v, f.protokoll, 1, "INTERN-PRUEFWORT-7Q", { sichtbar: false });
  f.protokoll.bereiche[4].notiz = "NOTIZ-PRUEFWORT-3K";
  BD.eintragNeu(v, f.protokoll, 5, "nur-intern-bereich");
  f.protokoll.bereiche[5].sichtbar = false;
  const k = A.kundenProtokoll(v, f, { name: "X" });
  const j = JSON.stringify(k);
  ok("WHITELIST: interner Eintrag steht nicht im Kundenprotokoll", !j.includes("INTERN-PRUEFWORT-7Q"));
  ok("WHITELIST: interne Notiz steht nicht im Kundenprotokoll", !j.includes("NOTIZ-PRUEFWORT-3K"));
  ok("WHITELIST: ein ganz interner Bereich fällt weg (keine leere Überschrift)", !k.bereiche.some((b) => b.nr === 5));
  ok("WHITELIST: Freigegebenes steht da", j.includes("sichtbar-eins"));
  ok("WHITELIST: Zahl der ausgeblendeten Punkte stimmt (Eintrag, Bereich, Notiz)", k.ausgeblendet === 3, k.ausgeblendet);
  ok("KUNDENBLATT: fehlende Kundendaten bleiben leer, kein Platzhalter", k.kunde.firma === "" && k.kunde.mail === "" && !j.includes("⟦"), k.kunde);
  f.satzCent = 7300;
  bs(v, f, "seite", "klein");
  const an = A.angebotExtern(v, f, { name: "X" }, { modus: "regel", satz: 19 }, null, 24, "de");
  const ja = JSON.stringify(an);
  ok("WHITELIST: Angebot trägt keinen Satz", !/7300|satzCent|"73(,00)?"/.test(ja) && !("satzCent" in an));
  ok("WHITELIST: Angebot trägt keine Stunden, Faktoren, Wiederverwendung", !/stunden|faktor|"wv"|kosten|nutzen|markt/i.test(Object.keys(an).join(",") + JSON.stringify(an.positionen)));
}

/* ── KUNDENBLATT ohne Kundendaten (Stufe 3 § 1b): nie ein Platzhalter ── */
{
  const v = vorgang(); const f = F.aktuelle(v);
  BD.eintragNeu(v, f.protokoll, 1, "Papier");
  bs(v, f, "seite", "klein");
  F.unterschreiben(v, f, EINST.ust, "2026-10-07");
  const f2 = F.neueFassung(v, { anlass: "mehr", von: "kunde", datum: "2026-10-08" }).fassung;
  bs(v, f2, "liste", "klein");
  const blaetter = [A.kundenProtokoll(v, f, {}), A.angebotExtern(v, f, {}, EINST.ust, null, 24, "de"), A.nachtragExtern(v, f, f2, {}, EINST.ust, null, 24, "de")];
  ok("KUNDENBLATT: Protokoll, Angebot, Nachtrag ohne Kundendaten tragen kein ⟦", blaetter.every((b) => !JSON.stringify(b).includes("⟦")), blaetter.map((b) => JSON.stringify(b.kunde)));
  v.kunde.firma = "⟦KUNDE-1⟧";
  ok("KUNDENBLATT: ein eingetippter Platzhalter wird nicht gedruckt", A.angebotExtern(v, f, {}, EINST.ust, null, 24, "de").kunde.firma === "");
}

/* ── BAUAUFTRAG (§ 7c/7e) ── */
function kundenVorgang() {
  const v = vorgang(); const f = F.aktuelle(v);
  v.kunde.firma = "KUNDE-PRUEFWORT-4Z"; v.kunde.mail = "pruef@kunde.example"; v.kunde.telefon = "+49 30 1234567"; v.kunde.ansprechpartner = "Erika Prüfmuster";
  const e = BD.eintragNeu(v, f.protokoll, 6, "KUNDE-PRUEFWORT-4Z braucht eine Seite, Rückfragen an pruef@kunde.example oder +49 30 1234567");
  e.prio = "muss"; e.nutzen = { stundenMonat: 3, euroMonat: 200, text: "" };
  BD.eintragNeu(v, f.protokoll, 6, "Die Bäckerei Prüfwort hat keine Seite");
  f.satzCent = 7300;
  bs(v, f, "seite", "klein", { deckt: [e.id] });
  return v;
}
{
  const v = kundenVorgang(); const f = F.aktuelle(v);
  let r = BA.erzeuge(v, null, f, {}, P);
  ok("MD: wird erzeugt", r.ok, r);
  const md = r.md;
  ok("MD: Kopf art/format/vorgang/fassung", /^---\nart: bauauftrag\nformat: 1\nvorgang: V-2026-0007\nfassung: 1\n/.test(md));
  ok("MD: Kopf nennt stunden: ja und euro: nein (Vorgabe)", /\nstunden: ja\n/.test(md) && /\neuro: nein\n/.test(md));
  ok("MD: Kopf kunde ist immer der Platzhalter", /\nkunde: "⟦KUNDE-1⟧"\n/.test(md));
  ok("MD: Kopf verdeckt: ja", /\nverdeckt: ja\n/.test(md));
  ok("MD: mit Vorgabe-Haken kein €-Betrag", !/€/.test(md), md.match(/.*€.*/));
  ok("MD: mit Vorgabe-Haken stehen Stunden da", /Stunden \(Schätzung\)/.test(md));
  ok("MD: nur Aktionen aus der geschlossenen Liste", (md.match(/^\| ([A-ZÄÖÜ ]+) \|/gm) || []).slice(1).every((z) => BA.AKTIONEN.includes(z.slice(2, -2))), md.match(/^\| ([A-ZÄÖÜ ]+) \|/gm));
  ok("MD: keine Kundendaten (Prüfwort)", !md.includes("KUNDE-PRUEFWORT-4Z"));
  ok("MD: keine Kundendaten (Mail, Telefon, Name)", !md.includes("pruef@kunde.example") && !md.includes("1234567") && !md.includes("Prüfmuster"));
  ok("MD: Platzhalter stehen da", md.includes("⟦KUNDE-1⟧ braucht eine Seite"), md.match(/.*braucht.*/));
  ok("MD: Zuordnung steht nicht in der MD", !/KUNDE-PRUEFWORT|pruef@/.test(md) && !md.includes('"⟦KUNDE-1⟧":'));
  ok("MD: kein HTML", !/<[a-z!/]/i.test(md));
  const pm = PM.pruefeMail(md);
  ok("MD: null Befunde im Auslieferungsprüfer (pruefeMail)", pm.stellen.length === 0, pm.stellen.map((s) => s.kennung));
  ok("MD: App-Zahlen bleiben lesbar (nicht als ⟦BETRAG⟧/⟦DATUM⟧ verdeckt)", !/⟦(BETRAG|DATUM)-/.test(md) && /datum: 2026-10-07/.test(md) && /Nutzen: 3 h\/Monat/.test(md));
  v.zuordnung = r.zuordnung;
  r = BA.erzeuge(v, null, f, { euro: true }, P);
  ok("MD: mit „Euro“ stehen Beträge da", /€/.test(r.md) && /\neuro: ja\n/.test(r.md));
  ok("MD: mit „Euro“ trotzdem kein Stundensatz", !/(^|[^\d.,])73(,00)? ?€/.test(r.md) && !/stundensatz|satzCent/i.test(r.md), r.md.match(/.*73.*/g));
  r = BA.erzeuge(v, null, f, { stunden: false }, P);
  ok("MD: ohne „Stunden“ keine Stundenspalte", !/Stunden/.test(r.md.split("## Vollständiger")[0]) && /\nstunden: nein\n/.test(r.md));
  /* zweite Fassung: dieselben Platzhalter */
  const md1 = BA.erzeuge(v, null, f, {}, P);
  v.zuordnung = md1.zuordnung;
  const f2 = F.neueFassung(v, { anlass: "mehr", von: "kunde" }).fassung;
  BD.eintragNeu(v, f2.protokoll, 1, "Erika Prüfmuster will auch Kurse");
  const md2 = BA.erzeuge(v, f, f2, {}, P);
  const tok = (m) => (m.match(/⟦[A-Z]+-\d+⟧/g) || []);
  ok("MD: zweite Fassung trägt dieselben Platzhalter", md2.ok && md2.md.includes("⟦KUNDE-1⟧ braucht") && md2.md.includes("⟦KUNDE-2⟧ will auch Kurse") && !md2.md.includes("Prüfmuster"), tok(md2.md));
  /* Einlesen stellt dieselbe Fassung her, Klartext zurück */
  const ein = BA.einlesen(md2.md, P);
  ok("EINLESEN: Kopf wird erkannt", ein.ok && ein.kopf.vorgang === v.id && ein.kopf.fassung === "2", ein);
  v.zuordnung = md2.zuordnung;
  const st = BA.standAnwenden(ein.stand, f2, v, P);
  const kern = (x) => JSON.stringify([BD.alleEintraege(x.protokoll).map((y) => [y.nr, y.e]), x.umfang.bausteine]);
  { const a = kern(st.fassung), b = kern(f2); let i = 0; while (i < a.length && a[i] === b[i]) i++; ok("EINLESEN: stellt dieselbe Fassung her", a === b, [a.slice(i - 80, i + 80), b.slice(i - 80, i + 80)]); }
  ok("EINLESEN: Klartext kommt zurück", JSON.stringify(st.fassung).includes("KUNDE-PRUEFWORT-4Z braucht"));
  ok("EINLESEN: Fremdes wird mit Grund abgelehnt", !BA.einlesen("---\nart: rechnung\nformat: 1\n---\n", P).ok && /art/.test(BA.einlesen("---\nart: rechnung\nformat: 1\n---\n", P).grund));
  ok("EINLESEN: falsches Format wird mit Grund abgelehnt", /format/.test(BA.einlesen("---\nart: bauauftrag\nformat: 2\n---\n", P).grund));
  /* Antwort einfügen */
  const auf = BA.aufdecken("Fertig für ⟦KUNDE-1⟧, Mail an ⟦KUNDE-4⟧. Unbekannt: ⟦NAME-99⟧", v, P);
  ok("ANTWORT: Platzhalter werden zu Klartext", auf.text.includes("Fertig für KUNDE-PRUEFWORT-4Z") && auf.text.includes("pruef@kunde.example"));
  ok("ANTWORT: unbekannter Platzhalter bleibt stehen und wird genannt", auf.text.includes("⟦NAME-99⟧") && auf.unbekannt.join() === "⟦NAME-99⟧");
  /* Weitere Namen und Begriffe */
  ok("BEGRIFF: unbekannter Begriff steht erst im Klartext", md2.md.includes("Bäckerei Prüfwort"));
  v.weitereNamen = "Bäckerei Prüfwort";
  const m1 = BA.erzeuge(v, null, f, {}, P), m2 = BA.erzeuge(v, f, f2, {}, P);
  ok("BEGRIFF: nach dem Eintrag in keiner Fassung mehr", m1.ok && m2.ok && !m1.md.includes("Prüfwort") && !m2.md.includes("Prüfwort"));
  v.zuordnung = m2.zuordnung;
  const st2 = BA.standAnwenden(BA.einlesen(m2.md, P).stand, f2, v, P);
  ok("BEGRIFF: kommt beim Einlesen zurück", JSON.stringify(st2.fassung).includes("Die Bäckerei Prüfwort hat keine Seite") && !st2.unbekannt.length, st2.unbekannt);
  /* Eigenes Vorhaben */
  const eig = kopie(v); eig.eigenesVorhaben = true;
  const me = BA.erzeuge(eig, null, F.aktuelle(eig), {}, P);
  ok("EIGEN: eigenes Vorhaben → verdeckt: nein", me.ok && /\nverdeckt: nein\n/.test(me.md));
  ok("EIGEN: Vorgabe ist „aus“", F.neuerVorgang(1, EINST).eigenesVorhaben === false);
  /* Modul 25 fehlt / letzte Sicherung */
  ok("MODUL25: fehlt → nichts geht hinaus", BA.erzeuge(v, null, f, {}, null).ok === false && BA.erzeuge(v, null, f, {}, null).grund === "modul25");
  const blind = Object.assign({}, P, { pseudonymize: (t, o) => ({ text: t, map: Object.assign({}, o.map), tokens: [], findings: [] }) });
  const echteMaske = WN.maske; WN.maske = (_p, t, _n, m) => ({ text: t, map: m });
  const lr = BA.erzeuge(v, null, f, {}, blind); WN.maske = echteMaske;
  ok("SICHERUNG: letzte Sicherung hält an, wenn nach dem Verdecken noch ein Fund übrig ist", lr.ok === false && lr.grund === "sicherung" && !!lr.fund, lr);
}
{
  /* Vorgang ohne Kundendaten → später ausgefüllt → MD unverändert */
  const v = vorgang(); const f = F.aktuelle(v);
  BD.eintragNeu(v, f.protokoll, 6, "Termine online buchen");
  bs(v, f, "auftrag", "klein");
  const a = BA.erzeuge(v, null, f, {}, P);
  v.zuordnung = a.zuordnung;
  v.kunde.firma = "Spät eingetragen GmbH"; v.kunde.mail = "spaet@kunde.example";
  const b = BA.erzeuge(v, null, f, {}, P);
  ok("SPAET: Vorgang ohne Kundendaten → MD mit Platzhaltern, später ausgefüllt → MD unverändert", a.ok && b.ok && a.md === b.md && a.md.includes('kunde: "⟦KUNDE-1⟧"'));
  ok("SPAET: der Kundenausdruck zeigt den Klartext erst jetzt", A.kundenProtokoll(v, f, {}).kunde.firma === "Spät eingetragen GmbH");
}

/* ── TESTFALL BOUTIQUE (§ 12) ── */
{
  const v = WN.beispiel.boutique(1, EINST);
  const [f1, f2, f3] = v.fassungen;
  ok("BOUTIQUE: F1 hat B-01…B-08 und K-01…K-04", BD.alleEintraege(f1.protokoll).map((x) => x.e.id).join() === "B-01,B-02,B-03,B-04,B-05,B-06,B-07,B-08" && f1.umfang.bausteine.map((b) => b.id).join() === "K-01,K-02,K-03,K-04");
  ok("BOUTIQUE: F1 ist unterschrieben, F2 Internetseite ×2", !!f1.unterschrieben && f2.umfang.bausteine[0].menge === 2);
  const r = BA.erzeuge(v, f2, f3, {}, P);
  const zeilen = (a) => (r.md.match(new RegExp("^\\| " + a + " \\|", "gm")) || []).length;
  ok("BOUTIQUE: MD F2→F3 hat genau eine NEU-BAUEN-, eine ANPASSEN- und eine ENTFERNEN-Zeile", zeilen("NEU BAUEN") === 1 && zeilen("ANPASSEN") === 1 && zeilen("ENTFERNEN") === 1, [zeilen("NEU BAUEN"), zeilen("ANPASSEN"), zeilen("ENTFERNEN")]);
  const kn = R.kostenNutzen(f3, R.schaetze(f3), 24);
  ok("BOUTIQUE: Grenzlinie sichtbar", kn.grenze >= 0);
  const n = A.nachtragExtern(v, f2, f3, {}, EINST.ust, null, 24, "de");
  ok("BOUTIQUE: Nachtrag F2→F3 mit Preisunterschied", n.diff.brutto !== 0 && n.leistungen.length === 3);
  const f3b = kopie(f3); f3b.umfang.bausteine.find((b) => b.name === "Warenwirtschaft").groesse = null;
  ok("BOUTIQUE: Warenwirtschaft erst NOCH NICHT GESCHÄTZT", F.vergleich(f2, f3b).bausteine.some((x) => x.aktion === "NOCH NICHT GESCHÄTZT"));
  ok("BOUTIQUE: keine echten Adressen (nur .example)", !/@(?![a-z.]*\.example)/.test(JSON.stringify(v)));
}

/* ── SICHERUNG (verschlüsselt, Anhänge Byte für Byte) ── */
{
  const SI = WN.sicherung;
  const v = vorgang(); v.kunde.firma = "Sicherungsprüfwort GmbH";
  const bytes = new Uint8Array(70000); for (let i = 0; i < bytes.length; i++) bytes[i] = (i * 31 + 7) & 255;
  v.anhaenge = [{ id: "A-01", name: "Angebot Kunde.pdf", typ: "application/pdf", groesse: bytes.length, blob: new Blob([bytes], { type: "application/pdf" }) }];
  const d = await SI.verschliessen("richtig-langes-pw", { vorgaenge: [v], speicher: { einstellungen: '{"satzCent":7300}' } }, "2026-10-07T10:00:00.000Z");
  const roh = JSON.stringify(d);
  ok("SICHERUNG: in der Datei steht kein Klartext (Kunde, Satz, Anhang-Name)", !roh.includes("Sicherungsprüfwort") && !roh.includes("7300") && !roh.includes("Angebot Kunde") && !roh.includes("V-2026"), roh.slice(0, 200));
  ok("SICHERUNG: Kopf nennt Art, Fassung, Datum — und das Paket", d.art === SI.ART && d.fassung === 1 && d.erstellt === "2026-10-07T10:00:00.000Z" && Object.keys(d).sort().join() === "art,erstellt,fassung,paket");
  let falsch = null; try { await SI.oeffnen("falsches-passwort", d); } catch (e) { falsch = e.message; }
  ok("SICHERUNG: falsches Passwort → „passwort“", falsch === "passwort", falsch);
  let kurz = null; try { await SI.verschliessen("kurz", { vorgaenge: [] }); } catch (e) { kurz = e.message; }
  ok("SICHERUNG: Passwort unter 8 Zeichen wird abgelehnt", kurz === "kurz", kurz);
  const r = await SI.oeffnen("richtig-langes-pw", d);
  const rb = r.vorgaenge[0].anhaenge[0].blob;
  const zurueck = new Uint8Array(rb && rb.arrayBuffer ? await rb.arrayBuffer() : new ArrayBuffer(0));
  ok("SICHERUNG: Rundlauf bringt Vorgang und Einstellungen zurück", r.vorgaenge[0].kunde.firma === "Sicherungsprüfwort GmbH" && r.speicher.einstellungen.includes("7300"));
  ok("SICHERUNG: Anhang kommt Byte für Byte zurück, Name und Art bleiben", zurueck.length === bytes.length && zurueck.every((b, i) => b === bytes[i]) &&
    r.vorgaenge[0].anhaenge[0].name === "Angebot Kunde.pdf" && !!rb && rb.type === "application/pdf");
  const da = kopie(v); da.titel = "schon hier";
  const z = SI.zusammenfuehren([da], r.vorgaenge.concat([vorgang(), { id: "kaputt" }]));
  ok("SICHERUNG: Zurückholen fügt hinzu, überschreibt nie", z.neu.length === 0 && z.schonDa === 3 && da.titel === "schon hier", z);
  const w = kopie(d); w.fassung = 2; let fs = null; try { await SI.oeffnen("richtig-langes-pw", w); } catch (e) { fs = e.message; }
  ok("SICHERUNG: fremde Fassung hat eine eigene Meldung", fs === "fassung", fs);
  ok("SICHERUNG: alte Klartext-Sicherung wird erkannt", SI.istAlt({ art: "workflowneeds-sicherung", vorgaenge: [] }) && !SI.istAlt(d));
  const jetzt = Date.parse("2026-10-21T10:00:00Z");
  ok("ERINNERUNG: nie gesichert → erinnern", SI.erinnernNoetig([v], null, jetzt));
  ok("ERINNERUNG: 13 Tage → nicht, 14 Tage → ja", !SI.erinnernNoetig([v], "2026-10-08T11:00:00Z", jetzt) && SI.erinnernNoetig([v], "2026-10-07T10:00:00Z", jetzt));
  ok("ERINNERUNG: nur das Beispiel → nicht erinnern", !SI.erinnernNoetig([WN.beispiel.boutique(1, EINST)], null, jetzt));
}

/* ── ANHÄNGE gehen nicht in die MD ── */
{
  const v = vorgang(); const f = F.aktuelle(v);
  v.anhaenge = [{ id: "A-01", name: "Anhangprüfwort-Kunde.png", typ: "image/png", groesse: 3 }];
  const m = BA.erzeuge(v, null, f, { stunden: true, euro: false }, P);
  ok("ANHANG: Name eines Anhangs steht nicht in der Bauauftrags-MD", m.ok && !m.md.includes("Anhangprüfwort"));
  const ang = JSON.stringify([A.angebotExtern(v, f, {}), A.kundenProtokoll(v, f, {})]);
  ok("ANHANG: Angebot und Bedarfsprotokoll (Whitelist) tragen keinen Anhang", ang.length > 50 && !ang.includes("Anhangprüfwort") && !ang.includes("A-01"));
}

/* ── ÜBERGABE an WorkFloh (Weiterleitungs-Bündel, nur aus der Whitelist) ── */
{
  const U = WN.uebergabe;
  const v = WN.beispiel.boutique(3, EINST); const f = F.aktuelle(v);
  f.satzCent = 7300; v.kunde.telefon = "";
  const pdfB = new Uint8Array([37, 80, 68, 70, 45, 1, 2, 3, 250]);
  v.anhaenge = [{ id: "A-01", name: "Plan vom Kunden.pdf", typ: "application/pdf", groesse: 9, blob: new Blob([pdfB], { type: "application/pdf" }) },
    { id: "A-02", name: "Mail.eml", typ: "message/rfc822", groesse: 4, blob: new Blob(["Hi\r\n"], { type: "message/rfc822" }) }];
  const a = U.auftrag(v, f, Object.assign({ firma: {} }, EINST), null, "2026-10-07T10:00:00.000Z");
  a.files = await U.dateien(v.anhaenge);
  const b = U.buendel([a], "2026-10-07T10:00:00.000Z");
  const txt = JSON.stringify(b);
  ok("ÜBERGABE: Form des WorkFloh-Bündels (wf forward, v 1, auftraege, status angebot)", b.wf === "forward" && b.v === 1 && b.count === 1 && a.status === "angebot" && Array.isArray(a.files) && typeof a.data === "object");
  ok("ÜBERGABE: kein Stundensatz (gestellt 73 €), keine Stunden", !/73,00|7300|Stundensatz|€\/h|\d+–\d+ h\b/.test(txt), txt.match(/.{0,30}(73,00|7300|Stundensatz).{0,30}/));
  ok("ÜBERGABE: keine internen Einträge (B-05 bleibt draußen)", !txt.includes("Vorgänger-Agentur"));
  ok("ÜBERGABE: Kunde im Klartext, leeres Feld ohne Platzhalter", a.data.nameFirma === "Boutique Beispiel" && a.data.email === "kontakt@boutique.example" && a.data.erreichbarkeit === "" && !txt.includes("⟦"));
  ok("ÜBERGABE: Datum TT.MM.JJJJ wie WorkFloh, Preis brutto", /^\d\d\.\d\d\.\d{4}$/.test(a.data.datum) && /brutto$/.test(a.data.preis));
  ok("ÜBERGABE: feste Kennung je Vorgang und Fassung", a.id === "wn-" + v.id + "-F" + f.nr && U.auftrag(v, f, EINST, null).id === a.id);
  const back = Buffer.from(a.files[0].data.split(",")[1], "base64");
  ok("ÜBERGABE: Anhänge als data-URL, Name und Art bleiben, Byte für Byte", a.files.length === 2 && a.files[0].name === "Plan vom Kunden.pdf" && a.files[0].mime === "application/pdf" &&
    a.files[0].data.startsWith("data:application/pdf;base64,") && back.equals(Buffer.from(pdfB)) && a.files[1].mime === "message/rfc822");
  ok("ÜBERGABE: unterschriebene Fassung sagt das in der Beschreibung", !f.unterschrieben || a.data.beschreibung.includes("Unterschrieben am"));
}

/* ── ÜBERGABE-BLP an BookLedgerPro (Datenvertrag v1, nur aus der Whitelist; Klaus 2026-10-26 D22) ── */
{
  const U = WN.uebergabe;
  const v = WN.beispiel.boutique(3, EINST); const f = F.aktuelle(v);
  f.satzCent = 7300;
  const a = A.angebotExtern(v, f, {}, EINST.ust, null, EINST.zeitraum, "de");
  const ad = U.blpAdresse(a), n = ad.nutzlast;
  const txt = JSON.stringify(n);
  ok("ÜBERGABE-BLP: Vertrag v1, quelle workflow-needs, modus angebot, Adresse auf BookLedgerPro mit ?uebernahme=", ad.ok && n.v === 1 && n.quelle === "workflow-needs" && n.modus === "angebot" && ad.url.startsWith(U.BLP_ZIEL + "?uebernahme=") && /^[A-Za-z0-9_-]+$/.test(ad.url.split("?uebernahme=")[1]), ad);
  ok("ÜBERGABE-BLP: jede Hauptposition als 1 × Netto mit USt-Satz; Summe gleich dem Angebot netto; Optionales bleibt draußen", n.positionen.length === a.positionen.length && n.positionen.every((p, i) => p.menge === 1 && p.einzelpreisCent === Math.round(a.positionen[i].nettoCent) && [0, 7, 19].includes(p.ustSatz) && p.beschreibung.length <= 140)
    && n.positionen.reduce((x, p) => x + p.einzelpreisCent, 0) === a.summen.netto && !a.optional.some((o) => txt.includes(o.beschreibung.slice(0, 40))), n.positionen);
  ok("ÜBERGABE-BLP: kein Stundensatz (gestellt 73 €), keine Stunden, kein Platzhalter", !/73,00|7300|Stundensatz|€\/h|\d+–\d+ h\b|⟦/.test(txt), txt.match(/.{0,30}(73,00|7300|Stundensatz|⟦).{0,30}/));
  ok("ÜBERGABE-BLP: Kunde und Angebotsnummer im Klartext, Fassung > 1 an der Nummer", n.kundeName === "Boutique Beispiel" && n.angebotsNr === a.nummer + (a.fassung > 1 ? "-F" + a.fassung : "") && n.titel.length > 0, [n.kundeName, n.angebotsNr, n.titel]);
  const leer = U.blpAdresse(Object.assign({}, a, { positionen: [] }));
  const viele = U.blpAdresse(Object.assign({}, a, { positionen: Array.from({ length: 21 }, (_, i) => ({ beschreibung: "P" + i, nettoCent: 100, ustSatz: 19 })) }));
  ok("ÜBERGABE-BLP: ohne Position und über 20 Positionen wird nicht übergeben, mit Grund", !leer.ok && /keine Position/.test(leer.grund) && !viele.ok && /höchstens 20/.test(viele.grund), [leer, viele]);
  const dec = JSON.parse(Buffer.from(ad.url.split("?uebernahme=")[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  ok("ÜBERGABE-BLP: die Adresse trägt genau die Nutzlast (base64url, UTF-8)", JSON.stringify(dec) === txt);
}

/* ── KALIBRIERUNG gegen eigene Aufträge (intern) ── */
{
  const v = WN.beispiel.boutique(4, EINST);
  const f1 = v.fassungen[0], f3 = F.aktuelle(v);
  const s1 = R.schaetze(f1);
  v.ist = { [f1.nr]: 31.5, [f3.nr]: 99 };
  const z = R.istVergleich([v]);
  const mitte = (s1.stundenVon + s1.stundenBis) / 2;
  ok("IST: nur unterschriebene Fassungen zählen", !!f1.unterschrieben && z.length === (f3.unterschrieben ? 2 : 1) && z[0].fassung === f1.nr, z);
  ok("IST: Abweichung gegen die Mitte der Schätzung", z[0].abweichungPct === Math.round((31.5 - mitte) / mitte * 100) && z[0].von === s1.stundenVon, z[0]);
  ok("IST: leerer oder negativer Wert zählt nicht", R.istVergleich([Object.assign(kopie(v), { ist: { [f1.nr]: "", 2: -3 } })]).length === 0);
  const md = BA.erzeuge(v, null, f3, { stunden: true }, P);
  const ang = JSON.stringify(A.angebotExtern(v, f1, {})), ueb = JSON.stringify(WN.uebergabe.auftrag(v, f1, EINST));
  ok("IST: Ist-Stunden gehen nicht in MD, Angebot oder Übergabe", md.ok && !/31[,.]5/.test(md.md) && !/31[,.]5/.test(ang) && !/31[,.]5/.test(ueb));
  const K = WN.KALIBRIERUNG;
  ok("BILDSCHIRME: gezählte Zeilen tragen eine Zahl, mycel-karte bleibt „nicht gezählt“", K.zeilen.filter((x) => x.bildschirme == null).map((x) => x.repo).join() === "mycel-karte" && typeof K.bildschirmRegel === "string" && K.bildschirmRegel.length > 40);
  ok("KATALOG: jeder nachgesehene Baustein nennt Datum und Stand im Hinweis", WN.BAUSTEINE.filter((b) => b.geprueft).every((b) => /^nachgesehen 2026-\d\d-\d\d/.test(b.hinweis)));
}


/* ── STUFE 3: VIER BEISPIELE AUS DEN EIGENEN REPOS (§ 3) ── */
{
  const E73 = Object.assign(kopie(EINST), { satzCent: 7300, wartung: { freistunden: 4, wochen: 8, pauschaleCent: 30000 }, firma: { name: "Prüf-Firma" } });
  const L = WN.beispiel.liste();
  ok("BEISPIELE: zwanzig im Register (Boutique, vier aus den Repos, Tomys Hub gesamt, vier fertige Apps, Pro-Verbund gesamt, neun weitere Repos)", L.map((b) => b.id).join() === "boutique,tomys,psb,alis,eigene,tomys-gesamt,familienakte,bookledgerpro,workflowpdfpro,privatebrainpro,proverbund,rezeptbuch,mixarium,mixariumpage,calculate,kimsync,workflohpage,dateiorganizer,needs,toolpoint", L.map((b) => b.id));
  for (const b of L.filter((x) => x.id !== "boutique")) {
    const v = b.bauen(3, E73), ff = v.fassungen, ak = F.aktuelle(v);
    ok(`BEISPIEL ${b.id}: lädt, trägt bid und beispiel`, v.bid === b.id && v.beispiel === true && WN.beispiel.bidVon(v) === b.id);
    ok(`BEISPIEL ${b.id}: mindestens zwei Fassungen, jede mit Anlass`, ff.length >= 2 && ff.slice(1).every((f) => f.anlass && f.von));
    ok(`BEISPIEL ${b.id}: alle 18 Bereiche gültig, mindestens 12 ausgefüllt`, WN.BEREICHE.every((x) => ak.protokoll.bereiche[x.nr]) && BD.fortschritt(ak.protokoll) >= 12, BD.fortschritt(ak.protokoll));
    const ids = new Set(); ff.forEach((f) => { BD.alleEintraege(f.protokoll).forEach((x) => ids.add(x.e.id)); f.umfang.bausteine.forEach((x) => ids.add(x.id)); });
    const lueckenlos = ["B", "K", "O"].every((art) => { const n = v.zaehler[art] || 0; for (let i = 1; i <= n; i++) if (!ids.has(art + "-" + String(i).padStart(2, "0"))) return false; return [...ids].filter((x) => x.startsWith(art + "-")).length === n; });
    ok(`BEISPIEL ${b.id}: Kennungen lückenlos aus dem Zähler`, lueckenlos, v.zaehler);
    ok(`BEISPIEL ${b.id}: jeder Baustein deckt einen Bedarf oder ist benannt`, ff.every((f) => f.umfang.bausteine.every((x) => Array.isArray(x.deckt) && (x.deckt.length || x.name))));
    const s = R.schaetze(ak);
    ok(`BEISPIEL ${b.id}: rechnet (Schätzung > 0)`, s.stundenBis > 0 && s.kostenBis > 0);
    ok(`BEISPIEL ${b.id}: keine echten Adressen (nur .example)`, !/@(?![a-z0-9.-]*\.example)/.test(JSON.stringify(v)));
    ok(`BEISPIEL ${b.id}: kein echter Personenname im Kundenfeld (Ansprechpartner erfunden)`, !v.kunde.ansprechpartner || /Beispiel/.test(v.kunde.ansprechpartner), v.kunde.ansprechpartner);
    ok(`BEISPIEL ${b.id}: Ist-Stunden nur an unterschriebenen Fassungen`, Object.keys(v.ist || {}).length >= 2 && Object.keys(v.ist).every((nr) => ff.find((f) => String(f.nr) === nr && f.unterschrieben)));
    const an = JSON.stringify(A.angebotExtern(v, ak, E73.firma, E73.ust, null, 24, "de"));
    ok(`BEISPIEL ${b.id}: Angebot ohne Satz (73 €), ohne ⟦`, !/7300|73,00|satzCent/.test(an) && !an.includes("⟦"));
    const ueb = JSON.stringify(WN.uebergabe.auftrag(v, ak, E73, null));
    ok(`BEISPIEL ${b.id}: Übergabe ohne Satz (73 €)`, !/7300|73,00|Stundensatz/.test(ueb));
    const alt = ff[ff.length - 2];
    const md = BA.erzeuge(v, alt, ak, {}, P);
    ok(`BEISPIEL ${b.id}: Bauauftrag entsteht, verdeckt ${b.id === "eigene" ? "nein" : "ja"}`, md.ok && new RegExp("\\nverdeckt: " + (b.id === "eigene" ? "nein" : "ja") + "\\n").test(md.md), md.grund || md.fund);
    if (b.id !== "eigene") ok(`BEISPIEL ${b.id}: Bauauftrag ohne Kundendaten`, md.ok && !md.md.includes(v.kunde.firma) && !md.md.includes(v.kunde.mail));
  }
  /* Schlüssigkeit (Klaus 2026-11-13: „beim Rückwärtseinfügen müsste eine Meldung kommen, wenn etwas nicht schlüssig ist“):
     je Fassung zeigt jeder Baustein nur auf Bedarfe, die es in DIESER Fassung gibt, und jeder Muss-Bedarf ist abgedeckt. */
  for (const b of L) {
    const v = b.bauen(3, E73), funde = [];
    v.fassungen.forEach((f) => {
      const da = new Set(BD.alleEintraege(f.protokoll).map((x) => x.e.id));
      const gedeckt = new Set(f.umfang.bausteine.flatMap((x) => x.deckt || []));
      f.umfang.bausteine.forEach((x) => (x.deckt || []).forEach((id) => { if (!da.has(id)) funde.push(`F${f.nr} ${x.id} deckt ${id}, das es nicht gibt`); }));
      BD.bedarfe(f.protokoll).forEach((e) => { if (e.prio === "muss" && !gedeckt.has(e.id)) funde.push(`F${f.nr} Muss-Bedarf ${e.id} ohne Baustein`); });
    });
    ok(`SCHLÜSSIG ${b.id}: jeder Baustein zeigt auf einen vorhandenen Bedarf, jeder Muss-Bedarf ist abgedeckt`, funde.length === 0, funde.slice(0, 4));
  }
  /* Offene Frage abhaken (Klaus 2026-11-14: „löse diese Widersprüche selber auf“) */
  { const v = vorgang(); const f = v.fassungen[0];
    const o1 = BD.eintragNeu(v, f.protokoll, 18, "Welche Farben gelten?", { wer: "Inhaberin", bis: "2026-01-01" });
    const o2 = BD.eintragNeu(v, f.protokoll, 18, "Wer pflegt die Preise?", { wer: "Inhaberin", bis: "2026-12-01" });
    o1.geklaert = "2026-01-02"; o1.antwort = "Blau und Weiß";
    const md = BA.erzeuge(v, null, f, {}, P);
    const offen = (md.md.split("## Offene Punkte")[1] || "").split("### Geklärt")[0];
    ok("GEKLÄRT: abgehakte Frage steht nicht unter „Offene Punkte“, die offene schon", md.ok && !offen.includes(o1.id) && offen.includes(o2.id), offen);
    ok("GEKLÄRT: … sondern unter „Geklärt“ mit Datum und Antwort", md.ok && md.md.includes("- " + o1.id + ": Welche Farben gelten? — geklärt 2026-01-02: Blau und Weiß"));
    const j = BA.einlesen(md.md, P), w = kopie(v), back = BA.standAnwenden(j.stand, F.aktuelle(w), w, P).fassung;
    const b1 = back.protokoll.bereiche[18].eintraege.find((e) => e.id === o1.id);
    ok("GEKLÄRT: Einlesen bringt Datum und Antwort zurück", !!b1 && b1.geklaert === "2026-01-02" && b1.antwort === "Blau und Weiß", b1);
    const kp = JSON.stringify(A.kundenProtokoll(v, f));
    ok("GEKLÄRT: Kundenblatt trägt geklärt und Antwort", kp.includes("\"geklaert\":\"2026-01-02\"") && kp.includes("Blau und Weiß"));
    const nf = F.neueFassung(v, { anlass: "x", von: "betrieb" }), f2 = nf.fassung || F.aktuelle(v); const e2 = f2.protokoll.bereiche[18].eintraege.find((e) => e.id === o2.id); e2.geklaert = "2026-11-14";
    ok("GEKLÄRT: Abhaken zählt im Vergleich der Fassungen als Änderung", JSON.stringify(F.vergleich(f, f2)).includes(o2.id));
    ok("RAHMEN-TEXT: „Ohne Internet“ sagt, dass nur das Wichtige ohne Netz gehen muss; Datenort ohne „nur“",
      WN.rahmen.name("offline", "immer", "de").startsWith("ja, alles Wichtige geht ohne Internet") && WN.rahmen.name("datenort", "geraet", "de") === "auf dem Gerät"); }
  /* Rahmen an den App-Beispielen (Klaus 2026-11-14): jede Fassung erfragt, „Nicht gewünscht“ mit derselben Kennung in allen Fassungen */
  for (const id of ["familienakte", "bookledgerpro", "workflowpdfpro", "privatebrainpro", "proverbund", "rezeptbuch", "mixarium", "mixariumpage", "calculate", "kimsync", "workflohpage", "dateiorganizer", "needs", "toolpoint"]) {
    const v = L.find((b) => b.id === id).bauen(4, E73), ff = v.fassungen;
    const nid = ff.map((f) => (f.protokoll.nicht || []).map((n) => n.id).join());
    ok(`RAHMEN-BSP ${id}: jede Fassung hat den Rahmen erfragt, „Nicht gewünscht“ gleich in allen Fassungen`, ff.every((f) => WN.rahmen.erfragt(f.protokoll)) && nid.every((x) => x === nid[0]) && nid[0].length > 0, nid);
    const ueber = ff.flatMap((f) => (f.protokoll.bereiche[18].eintraege || []).filter((e) => e.bis && e.bis < f.datum && !e.geklaert).map((e) => `F${f.nr} ${e.id} ${e.bis}`));
    ok(`RAHMEN-BSP ${id}: keine ungeklärte offene Frage mit einer Frist vor dem Datum ihrer Fassung`, ueber.length === 0, ueber);
    const md = BA.erzeuge(v, null, F.aktuelle(v), {}, P);
    ok(`RAHMEN-BSP ${id}: Bauauftrag hat einen ausgefüllten Rahmen`, md.ok && /## Rahmen/.test(md.md) && !/noch nicht erfragt/.test(md.md.split("## Zu tun")[0]), md.grund || md.fund);
  }
  /* 29.12.2026: Personen und Anschriften im freien Text (alle Namen erfunden) */
  { const v = vorgang(); v.kunde.firma = "Werkstatt Mooskamp"; v.kunde.ansprechpartner = "Frau Ayşe Demirkök"; v.titel = "Belege per Foto erfassen"; const f = v.fassungen[0];
    BD.eintragNeu(v, f.protokoll, 6, "Rechnungen schreiben und versenden, klärt Frau Zoraya Quendelin", { prio: "muss" });
    BD.eintragNeu(v, f.protokoll, 6, "Zoraya Quendelin prüft 12 Belege am 03.12.2026 für 450,00 €", {});
    BD.eintragNeu(v, f.protokoll, 4, "Name – Klasse\nHenrik Osterloh – 3a", {});
    BD.eintragNeu(v, f.protokoll, 3, "Klassenbuch und Klasse 3a pflegen, keine Live-Abfrage", {});
    BD.eintragNeu(v, f.protokoll, 3, "Für den Kunde Klasse 3a anlegen", {});   // hier hält die Maske „Klasse“ für einen Namen; oben muss das Wort lesbar bleiben
    BD.eintragNeu(v, f.protokoll, 3, "Zoraya Quendelin sammelt die Zettel", {});   // steht im Auftrag vor der Stelle, an der der Name zu erkennen ist
    BD.eintragNeu(v, f.protokoll, 18, "Abholen in Lindenweg 5, 24103 Kiel, dort ist Swantje Achterkirch", { wer: "Swantje Achterkirch", bis: "" });
    const NAMEN = /Quendelin|Zoraya|Achterkirch|Swantje|Osterloh|Henrik|Lindenweg|24103|Demirkök|Ayşe|Mooskamp/;
    const r = BA.erzeuge(v, null, f, {}, P), md = r.md || "";
    ok("MASKE: kein Name und keine Anschrift im freien Text geht hinaus", r.ok && !NAMEN.test(md), r.fund || r.grund || (md.match(/.*(?:Quendelin|Zoraya|Achterkirch|Swantje|Osterloh|Henrik|Lindenweg|24103).*/) || [""])[0]);
    ok("MASKE: der Auftrag bleibt lesbar", /Rechnungen schreiben und versenden/.test(md) && /prüft 12 Belege am ⟦DATUM-1⟧ für ⟦BETRAG-1⟧/.test(md) && /Klassenbuch und Klasse 3a pflegen, keine Live-Abfrage/.test(md) && !/PSEUDONYMISIERT|‹/.test(md), md.slice(0, 2600));
    v.zuordnung = r.zuordnung; const zwei = BA.erzeuge(v, null, f, {}, P);
    ok("MASKE: derselbe Name hat überall und beim nächsten Mal denselben Platzhalter", zwei.md === md && Object.values(r.zuordnung).filter((x) => x === "Zoraya Quendelin").length === 1, r.zuordnung);
    const auf = BA.aufdecken(md, v, P), zur = BA.standAnwenden(BA.einlesen(md, P).stand, f, v, P);
    ok("MASKE: auf dem Gerät kommt alles zurück", auf.text.includes("klärt Frau Zoraya Quendelin") && auf.text.includes("Lindenweg 5, 24103 Kiel") && !auf.unbekannt.length && /Swantje Achterkirch/.test(JSON.stringify(zur.fassung)) && !zur.unbekannt.length, auf.unbekannt);
    const fremd = vorgang(); BD.eintragNeu(fremd, fremd.fassungen[0].protokoll, 3, "⟦NAME-7⟧ liefert die Vorlage"); const fr = BA.erzeuge(fremd, null, fremd.fassungen[0], {}, P);
    ok("MASKE: ein unbekannter Platzhalter bleibt stehen", fr.ok && fr.md.includes("⟦NAME-7⟧ liefert die Vorlage"), (fr.md || "").match(/.*liefert.*/));
    const ver = vorgang(); BD.eintragNeu(ver, ver.fassungen[0].protokoll, 3, "Rückfragen an Frau Zoraya Quendelin"); BD.eintragNeu(ver, ver.fassungen[0].protokoll, 3, "⟦NAME-1⟧ liefert die Vorlage"); const ve = BA.erzeuge(ver, null, ver.fassungen[0], {}, P); ver.zuordnung = ve.zuordnung;
    ok("MASKE: steht „⟦NAME-1⟧“ schon in einem Eintrag, bekommt kein echter Name dieselbe Nummer", ve.ok && !("⟦NAME-1⟧" in ve.zuordnung) && ve.md.includes("⟦NAME-1⟧ liefert die Vorlage") && /Rückfragen an Frau ⟦NAME-[2-9]⟧/.test(ve.md) && BA.aufdecken(ve.md, ver, P).text.includes("⟦NAME-1⟧ liefert die Vorlage"), ve.zuordnung);
    for (const [n, t] of [["Tabelle mit Größe, zweite mit dem Namen hinten", "Name | Größe\n\nZorvane Sandmoor | XL\n\nRückennummer | Name\n12 | Oke Kratzberg"], ["Liste mit langem Strich", "Mannschaft:\n– Zorvane Sandmoor\n– Oke Kratzberg\nVielen Dank"], ["Vornamen mit Semikolon", "Vorname; Größe\nZorvane; XL\nOke; L"]]) {
      const lv = vorgang(); BD.eintragNeu(lv, lv.fassungen[0].protokoll, 3, t); const x = BA.erzeuge(lv, null, lv.fassungen[0], {}, P); ok("MASKE: " + n, x.ok && !/Zorvane|Sandmoor|Oke|Kratzberg/.test(x.md), x.fund || x.grund || (x.md || "").match(/.*(?:Zorvane|Kratzberg|Oke).*/)); }
    { const sv = vorgang(); BD.eintragNeu(sv, sv.fassungen[0].protokoll, 3, "Keine Live-Abfrage von Preisen"); const x = BA.erzeuge(sv, null, sv.fassungen[0], {}, P); ok("MASKE: „Keine Live-Abfrage von Preisen“ ist kein Name", x.ok && x.md.includes("Keine Live-Abfrage von Preisen"), (x.md || "").match(/.*Preisen.*/)); }
    const viele = vorgang(); BD.eintragNeu(viele, viele.fassungen[0].protokoll, 3, "Tel. 04321 987654, a@beispiel.example, b@beispiel.example, c@beispiel.example, klärt Frau Zoraya Quendelin"); const vi = BA.erzeuge(viele, null, viele.fassungen[0], {}, P);
    ok("MASKE: auch neben vielen fertigen Platzhaltern wird der Name verdeckt", vi.ok && !/Quendelin|Zoraya|987654/.test(vi.md), vi.fund || vi.grund || (vi.md || "").match(/.*klärt.*/));
    const nest = vorgang(); nest.kunde.firma = "Werkstatt Mooskamp"; nest.kunde.ansprechpartner = "Frau Ayşe Demirkök"; const nt = "Anschrift: Werkstatt Mooskamp\nKunde: Werkstatt Mooskamp\nAnsprechpartner: Frau Ayşe Demirkök\nAnschrift: ⟦NAME-7⟧\nTelefon: ⟦NAME-7⟧ 0 12 34";
    BD.eintragNeu(nest, nest.fassungen[0].protokoll, 3, nt); const ne = BA.erzeuge(nest, null, nest.fassungen[0], {}, P); nest.zuordnung = ne.zuordnung;
    ok("MASKE: nie ein Platzhalter im anderen, auch hinter „Anschrift:“ und „Kunde:“", ne.ok && !/[‹›]|Mooskamp|Demirkök|0 12 34/.test(ne.md) && !/[‹›⟦⟧]/.test(Object.values(ne.zuordnung).join("")) && BD.alleEintraege(BA.standAnwenden(BA.einlesen(ne.md, P).stand, nest.fassungen[0], nest, P).fassung.protokoll)[0].e.text === nt, [ne.fund, ne.zuordnung, (ne.md || "").match(/.*Anschrift.*/)]);
    const tab = vorgang(); BD.eintragNeu(tab, tab.fassungen[0].protokoll, 3, "Abholung durch Herrn Harmsdorp.\nName\tKunden-Nr.\nHenrik Osterloh\t32284633\nName | Klasse\nMara Testfeld | 3a\nName, Geburtsdatum, Kundennummer\nOle Sandmoor, 08.08.1947, 85728997"); const ta = BA.erzeuge(tab, null, tab.fassungen[0], {}, P);
    ok("MASKE: Geburtsdatum und Kundennummer unter ihrer Überschrift, auch in der zweiten Tabelle", ta.ok && !/Harmsdorp|Henrik|Osterloh|32284633|Mara|Testfeld|Ole|Sandmoor|1947|85728997/.test(ta.md), ta.fund || (ta.md || "").match(/.*Klasse[\s\S]{0,200}/));
    const otto = vorgang(); otto.kunde.firma = "Otto"; otto.weitereNamen = "Levke"; BD.eintragNeu(otto, otto.fassungen[0].protokoll, 3, "Herr Otto Quendelin ruft an, Frau Levke Sandmoor auch. Otto zahlt."); const ot = BA.erzeuge(otto, null, otto.fassungen[0], {}, P);
    ok("MASKE: heißt der Kunde wie der Vorname einer anderen Person, bleibt deren Nachname nicht stehen", ot.ok && !/Quendelin|Sandmoor|Otto|Levke/.test(ot.md) && /⟦KUNDE-1⟧ zahlt/.test(ot.md), ot.fund || (ot.md || "").match(/.*ruft an.*/));
    for (const firma of ["", "Otto GmbH"]) { const fo = vorgang(); fo.kunde.firma = firma; BD.eintragNeu(fo, fo.fassungen[0].protokoll, 3, "Schreib Frau Otto und Herrn Otto Quellmann, dass die Otto GmbH liefert."); const x = BA.erzeuge(fo, null, fo.fassungen[0], {}, P); fo.zuordnung = x.zuordnung;
      ok(`MASKE: „Frau Otto“ neben der Firma „Otto GmbH“${firma ? " (als Kunde)" : ""}`, x.ok && !/Frau Otto|Quellmann/.test(x.md) && BA.aufdecken(x.md, fo, P).text.includes("Schreib Frau Otto und Herrn Otto Quellmann, dass die Otto GmbH liefert."), x.fund || x.grund || (x.md || "").match(/.*Schreib.*/)); }
    const m = WN.maske; WN.maske = undefined; const ohne = BA.erzeuge(v, null, f, {}, P);
    WN.maske = () => { throw new Error("Zoraya Quendelin"); }; const wirft = BA.erzeuge(v, null, f, {}, P);
    let z = 0; const nichts = (_p, t, _n, mm) => { z++; return { text: t, map: mm }; }; const frisch = Object.assign(kopie(v), { zuordnung: {} }); WN.maske = nichts; BA.erzeuge(frisch, null, f, {}, P); const halb = z / 2; z = 0;
    /* erst im zweiten Durchgang gefunden, aber nicht verdeckt */
    WN.maske = Object.assign((_p, t, _n, mm) => ({ text: t, map: ++z > halb && z > halb * 2 - 1 ? Object.assign({}, mm, { "⟦NAME-9⟧": "Zoraya Quendelin" }) : mm }), { leck: m.leck }); const leck = BA.erzeuge(frisch, null, f, {}, P); WN.maske = m;
    ok("MASKE: fehlt sie oder scheitert sie, geht nichts hinaus, ohne den Text zu nennen", !ohne.ok && ohne.grund === "maske" && !wirft.ok && wirft.grund === "maske" && !JSON.stringify(wirft).includes("Quendelin"), [ohne.grund, wirft.grund]);
    ok("MASKE: letzte Sicherung sucht auch, was die Maske gefunden hat", !leck.ok && leck.grund === "sicherung", leck.grund);
  }
  { const pin = JSON.parse(readFileSync(join(WURZEL, "vendor/maske/HERKUNFT.json"), "utf8"));
    ok("PIN: die Maske ist byte-gleich mit der Familienakte", Object.entries(pin.dateien).length === 3 && Object.entries(pin.dateien).every(([n, d]) => sha("vendor/maske/" + n) === d.ergebnisSha256));
    const sw = readFileSync(join(WURZEL, "sw.js"), "utf8"), ix = readFileSync(join(WURZEL, "index.html"), "utf8");
    ok("MASKE: im Offline-Vorrat und in der Seite eingebunden", ["assets/maske-laden.mjs?v=3", ...Object.keys(pin.dateien).map((n) => "vendor/maske/" + n)].every((x) => sw.includes('"' + x + '"')) && ix.includes('<script type="module" src="assets/maske-laden.mjs?v=3">')); }
  /* Rückwärtstest 2026-11-13: Vorname des Ansprechpartners allein im Freitext */
  { const v = vorgang(); v.kunde.ansprechpartner = "Sabine Musterfrau"; const f = v.fassungen[0];
    BD.eintragNeu(v, f.protokoll, 18, "Wohin wird gesichert?", { wer: "Sabine", bis: "" });
    BD.eintragNeu(v, f.protokoll, 3, "Sabine (kümmert sich um alles)");
    const md = BA.erzeuge(v, null, f, {}, P);
    ok("VERDECKT: Vorname des Ansprechpartners allein im Freitext geht nicht hinaus", md.ok && !/Sabine/.test(md.md), md.grund || (md.md.match(/.*Sabine.*/) || [""])[0]);
    { const w = vorgang(); w.kunde.ansprechpartner = "Herr Kai Beispiel"; const g = w.fassungen[0];
      BD.eintragNeu(w, g.protokoll, 3, "Beispielwerte aus dem Altbestand übernehmen, Kai prüft sie");
      const m2 = BA.erzeuge(w, null, g, {}, P);
      ok("VERDECKT: ein Namensteil IN einem anderen Wort hält den Bauauftrag nicht an und bleibt stehen", m2.ok && m2.md.includes("Beispielwerte"), m2.grund || m2.fund);
      ok("VERDECKT: … der Namensteil als ganzes Wort ist verdeckt", m2.ok && !/\bKai\b/.test(m2.md) && m2.md.includes("⟦KUNDE-2⟧ prüft"), (m2.md || "").match(/.*prüft.*/)); }
    ok("SUMME: Zeilen + genannte Zuschläge ergeben die Summe (Beispiel BookLedgerPro)", (() => {
      const g = WN.beispiel.liste().find((x) => x.id === "bookledgerpro").bauen(2, E73), ff = F.aktuelle(g), m = BA.erzeuge(g, null, ff, {}, P).md;
      const zahl = (t) => Number(t.replace(".", "").replace(",", "."));
      let v = 0, b = 0; m.split("\n").filter((z) => /^\| NEU BAUEN/.test(z)).forEach((z) => { const t = z.split("|")[5].trim().split("–"); v += zahl(t[0]); b += zahl(t[1]); });
      const zu = [...m.match(/Die Summe enthält zusätzlich zu den Zeilen: .*/)[0].matchAll(/([\d.,]+)(?:–([\d.,]+))? h/g)];
      zu.forEach((x) => { v += zahl(x[1]); b += zahl(x[2] || x[1]); });
      const s = m.match(/Stunden F\d+ ([\d.,]+)–([\d.,]+)/);
      return Math.abs(v - zahl(s[1])) < 0.6 && Math.abs(b - zahl(s[2])) < 0.6;
    })());
    ok("VERDECKT: … und die Summe nennt ihre Zuschläge", md.ok && /Die Summe enthält zusätzlich zu den Zeilen: .*Abstimmung 15 %/.test(md.md)); }
  const alis = WN.beispiel.liste().find((b) => b.id === "alis").bauen(4, E73);
  ok("BEISPIEL alis: offene F4 hat einen Baustein NOCH NICHT GESCHÄTZT", F.vergleich(alis.fassungen[2], alis.fassungen[3]).bausteine.some((x) => x.aktion === "NOCH NICHT GESCHÄTZT"));
  ok("BEISPIEL eigene: eigenes Vorhaben, je App eine Gruppe (Name beginnt mit dem App-Namen)", (() => { const v = WN.beispiel.liste().find((b) => b.id === "eigene").bauen(5, E73);
    const n = F.aktuelle(v).umfang.bausteine.map((x) => x.name); return v.eigenesVorhaben && ["Mein Rezeptbuch ·", "Sage-Protokol ·", "family-project ·", "PWA-Toolpoint ·"].every((a) => n.some((x) => x.startsWith(a))); })());
  ok("BEISPIELE: alte Boutique ohne bid wird als „boutique“ erkannt (kein Doppel)", WN.beispiel.bidVon({ beispiel: true, titel: "Internetseite für ein Modegeschäft" }) === "boutique" && WN.beispiel.bidVon({ titel: "x" }) === "");
  /* Tomys Hub — Gesamtprogramm (Klaus 2026-10-07): vollständig ausgefüllt, mit Anhängen und Unterschriften */
  {
    const bg = WN.beispiel.liste().find((b) => b.id === "tomys-gesamt"), g = bg.bauen(7, E73), gf = g.fassungen;
    ok("GESAMT: vier unterschriebene Fassungen, Ist 108,6 · 154,3 · 199,9 · 248,4 h", gf.length === 4 && gf.every((f) => f.unterschrieben) && JSON.stringify(g.ist) === JSON.stringify({ 1: 108.6, 2: 154.3, 3: 199.9, 4: 248.4 }), g.ist);
    ok("GESAMT: Kunde vollständig (Firma, Ansprechpartner, Anschrift, Mail, Telefon, Kundennummer) und erfunden", WN.KUNDENFELDER.every((k) => String(g.kunde[k.id]).trim()) && /Beispiel/.test(g.kunde.ansprechpartner) && /\.example$/.test(g.kunde.mail) && /^030 23125/.test(g.kunde.telefon));
    const namen = gf[3].umfang.bausteine.map((x) => x.name).join(" | ");
    ok("GESAMT: alle Teile des Programms stehen als Bausteine da", ["WorkFloh", "BookLedgerPro", "Internetseite", "Gestalter", "Brücke", "Tresor", "Knotennetz", "PDF-Werkzeug", "Prüfung beim Anhängen"].every((w) => namen.includes(w)), namen);
    { const f4 = gf[3], s4 = R.schaetze(f4, null), kn4 = R.kostenNutzen(f4, s4, 24), pos4 = R.positionen(f4, s4, kn4, null, "de");
      ok("GESAMT: alles beauftragt — keine Grenzlinie, keine Wahlposition im Angebot", f4.umfang.grenzeManuell === "keine" && pos4.optional.length === 0 && pos4.haupt.length > 10, [pos4.haupt.length, pos4.optional.length]); }
    ok("GESAMT: alle 18 Bereiche ausgefüllt", BD.fortschritt(F.aktuelle(g).protokoll) === 18, BD.fortschritt(F.aktuelle(g).protokoll));
    ok("GESAMT: Erklärung, Vereinbarung und Wartung aktiviert, mit Unterschriften (keine auf Papier)", ["erklaerung", "vereinbarung", "wartung"].every((a) => g[a].aktiviert && !g[a].papier && /^data:image\/png;base64,/.test(g[a].unterschriftBetrieb) && /^data:image\/png;base64,/.test(g[a].unterschriftKunde)));
    const g0 = bg.bauen(8, Object.assign(kopie(E73), { firma: { name: "" } })), rb = A.rechtsblatt(g0, "erklaerung", {});
    ok("GESAMT: ohne eigene Firmendaten steht im eingefrorenen Blatt eine erfundene Werkstatt", rb.firma.name === "Werkstatt Beispiel" && A.parteien(rb).auftraggeber[0] === "Tomys Hub");
    ok("GESAMT: Sterne beim Bedarf und bei der Abnahme", g.sterne.filter((x) => x.zeitpunkt === "bedarf").length === 8 && g.sterne.filter((x) => x.zeitpunkt === "abnahme").length === 8);
    const iv = R.istVergleich([g], null), letzte = iv.find((z) => z.fassung === 4);
    ok("GESAMT: „Ist × Satz“ = Ist-Stunden mal Satz der Fassung (248,4 h × 73 € = 18.133,20 €)", letzte && letzte.istKostenCent === Math.round(248.4 * 7300) && letzte.istKostenCent === 1813320 && letzte.kostenBis >= letzte.kostenVon, letzte);
    ok("GESAMT: sieben Anhänge angekündigt — Bilder, PDFs, E-Mails mit Typ", bg.anhaenge.length === 7 && bg.anhaenge.filter((a) => a.typ === "message/rfc822").length === 2 && bg.anhaenge.filter((a) => a.typ === "application/pdf").length === 2 && bg.anhaenge.filter((a) => /^image\//.test(a.typ)).length === 3);
    const magie = { "message/rfc822": (b) => /^From: /.test(b.toString("utf8", 0, 6)) || /\nFrom: /.test(b.toString("utf8", 0, 400)), "application/pdf": (b) => b.toString("latin1", 0, 5) === "%PDF-", "image/png": (b) => b[0] === 0x89 && b.toString("latin1", 1, 4) === "PNG", "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8 };
    const da = bg.anhaenge.map((a) => { try { const b = readFileSync(join(WURZEL, a.datei)); return magie[a.typ](b) && b.length > 500; } catch (_e) { return false; } });
    ok("GESAMT: jede angekündigte Datei liegt da und ist, was sie zu sein behauptet", da.every(Boolean), da);
    const alleDaten = bg.anhaenge.filter((a) => a.typ === "message/rfc822").map((a) => readFileSync(join(WURZEL, a.datei)).toString("latin1")).join("\n");
    ok("GESAMT: Beispiel-Mails tragen nur erfundene Adressen und keine Anweisung an eine KI", !/@(?![a-z0-9.-]*\.example)/.test(alleDaten) && !/ignore (all )?previous|ignoriere/i.test(alleDaten));
    ok("GESAMT: Anfrage-Mail trägt den Auftragszettel als Anhang, Rückfrage die alte Kundenliste", /filename="?Auftragszettel-Papier\.jpg/.test(alleDaten) && /filename="?Kundenliste-alt\.csv/.test(alleDaten));
  }
  ok("BEISPIELE: Erinnerung zählt keines der Beispiele", !WN.sicherung.erinnernNoetig(WN.beispiel.liste().map((b) => b.bauen(1, E73)), null, Date.parse("2026-10-07")));
}

/* ── STUFE 3: RECHTSBLÄTTER (§ 4) ── */
{
  const E73 = Object.assign(kopie(EINST), { satzCent: 7300, wartung: { freistunden: 6, wochen: 8, pauschaleCent: 30000 } });
  const ctx = { firma: { name: "Prüf-Firma", kontakt: "kontakt@pruef.example" }, ust: EINST.ust, tabellen: null, zeitraum: 24, wartung: E73.wartung };
  const v = F.neuerVorgang(9, E73, "2026-10-07"); const f = F.aktuelle(v);
  v.kunde.firma = "Kundin Prüf GmbH"; v.kunde.mail = "kundin@pruef.example";
  const b1 = BD.eintragNeu(v, f.protokoll, 6, "Termine online"); b1.prio = "muss";
  const b2 = BD.eintragNeu(v, f.protokoll, 6, "Geheim intern", { sichtbar: false });
  bs(v, f, "seite", "klein", { deckt: [b1.id] });
  F.unterschreiben(v, f, EINST.ust, "2026-10-07");
  const er = A.erklaerungExtern(v, ctx), ej = JSON.stringify(er);
  ok("ERKLÄRUNG: DSGVO-Grundlage, 3 Jahre, personenbezogene Daten ohne Frist, Rechte Art. 15–21", /Art\. 6 Abs\. 1 lit\. b DSGVO/.test(ej) && /drei Jahre/.test(ej) && /ohne zeitliche Grenze/.test(ej) && /Art\. 15–21/.test(ej));
  ok("ERKLÄRUNG: kein Satz, kein Preis, nicht das Wort „Analyse“", !/7300|73,00|satzCent|netto|€/.test(ej) && !/analyse/i.test(ej));
  ok("ERKLÄRUNG: Firma und Kunde aus der Whitelist", er.firma.name === "Prüf-Firma" && er.kunde.firma === "Kundin Prüf GmbH" && !("zuordnung" in er.kunde));
  ok("ERKLÄRUNG: ohne beide Unterschriften nicht aktivierbar", !A.kannAktivieren(v, "erklaerung") && !A.aktivieren(v, "erklaerung", ctx));
  v.erklaerung = { unterschriftBetrieb: "data:image/png;base64,AAAA" };
  ok("ERKLÄRUNG: eine Unterschrift reicht nicht", !A.kannAktivieren(v, "erklaerung"));
  v.erklaerung.unterschriftKunde = "data:image/png;base64,BBBB";
  ok("ERKLÄRUNG: beide Unterschriften → aktivierbar, aktiviert", A.aktivieren(v, "erklaerung", ctx, "2026-10-07") && v.erklaerung.aktiviert === "2026-10-07");
  ctx.firma.name = "Umbenannt GmbH"; v.kunde.firma = "Andere Kundin";
  const er2 = A.erklaerungExtern(v, ctx);
  ok("ERKLÄRUNG: aktiviert = eingefroren (Firma, Kunde, Text bleiben)", er2.firma.name === "Prüf-Firma" && er2.kunde.firma === "Kundin Prüf GmbH" && er2.aktiviert === "2026-10-07" && er2.unterschriftKunde.endsWith("BBBB"));
  ok("ERKLÄRUNG: zweites Aktivieren ändert nichts", !A.aktivieren(v, "erklaerung", ctx, "2026-12-01") && v.erklaerung.aktiviert === "2026-10-07");
  const m = A.alsText(er2);
  ok("ERKLÄRUNG: Text fürs mailto trägt Betreff und alle Abschnitte, keine Unterschrift", /Verschwiegenheits/.test(m.betreff) && m.text.includes("7. Ihre Rechte") && !m.text.includes("data:image"));
  ok("ERKLÄRUNG: Bedarfsprotokoll nennt die Erklärung vom Datum", A.kundenProtokoll(v, f, {}).erklaerungVom === "2026-10-07");
  ctx.firma.name = "Prüf-Firma"; v.kunde.firma = "Kundin Prüf GmbH";
  /* Kopf mit beiden Parteien, „Für den Auftragnehmer“ (Klaus' Tablet 2026-10-07) */
  const PA = A.parteien(er2);
  ok("PARTEIEN: Auftragnehmer und Auftraggeber stehen mit Namen da", PA.auftragnehmer[0] === "Prüf-Firma" && PA.auftraggeber[0] === "Kundin Prüf GmbH" && PA.auftraggeber.join(" ").includes("kundin@pruef.example"));
  ok("PARTEIEN: im mailto-Text und in der Übergabe-Datei", m.text.includes("Auftragnehmer: Prüf-Firma") && m.text.includes("Auftraggeber: Kundin Prüf GmbH") && /Auftraggeber<\/b><br>Kundin Prüf GmbH/.test(A.alsHtml(er2)));
  ok("PARTEIEN: in der Übergabe-Datei liegt die Linie UNTER der Unterschrift", /<div class="s"><img[^>]*><\/div>Für Prüf-Firma/.test(A.alsHtml(er2)));
  const ohneFirma = A.erklaerungExtern(F.neuerVorgang(10, E73, "2026-10-07"), { firma: {} });
  ok("PARTEIEN: ohne Firmenname „Für den Auftragnehmer“, nicht „Für der“", ohneFirma.text.links.startsWith("Für den Auftragnehmer") && A.linksText("Für der Auftragnehmer (verpflichtet sich)") === "Für den Auftragnehmer (verpflichtet sich)");
  const vb = A.vereinbarungExtern(v, ctx), vj = JSON.stringify(vb);
  ok("VEREINBARUNG: nennt Angebot, Fassung und die Kennungen des Ziels (nur freigegebene)", vb.fassung === 1 && vb.text.bezug.ziel.join() === b1.id && vj.includes("Fassung 1") && !vj.includes(b2.id));
  ok("VEREINBARUNG: kein Stundensatz (73 €)", !/7300|73,00|satzCent|Stundensatz/.test(vj));
  ok("VEREINBARUNG: Zahlung je Baustein, Nutzungsrecht unbegrenzt, Änderungen nur durch den Auftragnehmer", /je Baustein/.test(vj) && /zeitlich unbegrenztes Nutzungsrecht/.test(vj) && /nur Prüf-Firma vor/.test(vj));
  ok("VEREINBARUNG: Sperre nur der Bedienung, Daten bleiben, Export bleibt", /Bedienung der App gesperrt/.test(vj) && /Daten bleiben vollständig erhalten/.test(vj) && /exportieren/.test(vj));
  ok("VEREINBARUNG: Aktualisierungen zwei Jahre kostenlos, danach Wartungsvertrag, ohne Vertrag letzte Fassung", /ersten zwei Jahren ab Abnahme sind sie kostenlos/.test(vj) && /Ohne Wartungsvertrag läuft die App in ihrer letzten Fassung weiter/.test(vj));
  ok("VEREINBARUNG: Tabelle je Baustein mit Kennung und Preis aus dem Angebot", vb.text.abschnitte[2].tabelle.some((z) => z.kennung === "K-01" && z.deckt === b1.id && z.nettoCent > 0));
  const wa = A.wartungExtern(v, ctx), wj = JSON.stringify(wa);
  ok("WARTUNG: der Stundensatz steht drin (73,00 €) — das einzige Blatt", /73,00\s€/.test(wj) && wa.text.satzCent === 7300, [wa.text.satzCent, wa.text.abschnitte[4]]);
  ok("WARTUNG: „Abrechnung nach Zeitaufwand“ steht als eigener Abschnitt", wa.text.abschnitte.some((a) => a.titel === "Abrechnung nach Zeitaufwand") && wa.text.abschnitte.some((a) => a.titel === "Stundensatz"));
  ok("WARTUNG: Freistunden und Wochen aus Vorgang und Einstellung, Jahrespauschale ab dem 3. Jahr", /Inklusive 6 Stunden Fehlerbehebung in den ersten 8 Wochen/.test(wj) && /300,00\s€/.test(wj) && /dritten Jahr/.test(wj));
  ok("RECHT: kein Blatt trägt das Wort „Analyse“", [er2, vb, wa].every((x) => !/analyse/i.test(JSON.stringify(x))));
  const dat = WN.uebergabe.rechtsDateien(v, ctx);
  ok("ÜBERGABE: aktivierte Erklärung geht als HTML-Datei mit, Vereinbarung erst wenn aktiviert, Wartung nie", dat.length === 1 && dat[0].mime === "text/html" && /^Verschwiegenheitserklaerung_V-2026-0009\.html$/.test(dat[0].name));
  v.vereinbarung = { papier: true }; A.aktivieren(v, "vereinbarung", ctx, "2026-10-08"); v.wartung = { papier: true }; A.aktivieren(v, "wartung", ctx, "2026-10-08");
  const dat2 = WN.uebergabe.rechtsDateien(v, ctx);
  const html = dat2.map((d) => Buffer.from(d.data.split(",")[1], "base64").toString("utf8")).join("\n");
  ok("ÜBERGABE: auch mit aktivierter Wartung kein Stundensatz in den Dateien", dat2.length === 2 && !/73,00|7300/.test(html) && html.includes("Vereinbarung zu Zahlung"));
  const md = BA.erzeuge(v, null, f, {}, P);
  ok("MD: nennt nur „aktiviert: ja/nein“, keine Unterschrift", md.ok && /Verschwiegenheitserklärung aktiviert: ja/.test(md.md) && /Wartungsvertrag aktiviert: ja/.test(md.md) && !md.md.includes("data:image"));
  /* Gewährleistung, eingerechnet */
  const g0 = F.neuerVorgang(10, EINST, "2026-10-07"), gf = F.aktuelle(g0); ohneZuschlag(gf); bs(g0, gf, "seite", "klein", { manuell: { von: 10, bis: 10 } });
  const ohneFeld = gf.umfang.gewaehrleistungH === 0;
  const s0 = R.schaetze(gf); gf.umfang.gewaehrleistungH = 5; const s1 = R.schaetze(gf);
  ok("GEWÄHR: Freistunden sind eingerechnet (+5 h, +400 €), ohne Vorgabe 0", ohneFeld && s1.stundenVon - s0.stundenVon === 5 && s1.kostenVon - s0.kostenVon === 40000, [s0.stundenVon, s1.stundenVon]);
  const pz = R.positionen(gf, s1, R.kostenNutzen(gf, s1, 24), null, "de");
  ok("GEWÄHR: steckt im Preis der Positionen, nicht als eigene Zeile", pz.haupt.length === 1 && pz.haupt[0].nettoCent === 120000, pz.haupt.map((x) => x.nettoCent));
  ok("GEWÄHR: neuer Vorgang übernimmt die Freistunden aus der Vorgabe", F.aktuelle(F.neuerVorgang(11, E73, "2026-10-07")).umfang.gewaehrleistungH === 6);
  ok("KATALOG: „Freischaltung / Lizenz“ ist Schätzung, nicht nachgesehen", WN.BAUSTEINE.some((x) => x.id === "lizenz" && !x.geprueft && /Schätzung/.test(x.hinweis)));
}

/* ── STUFE 3: STERNE DER MITARBEITER (§ 4f A) ── */
{
  const v = vorgang(); const f = F.aktuelle(v);
  const e1 = BD.eintragNeu(v, f.protokoll, 6, "Lager sehen");
  const e2 = BD.eintragNeu(v, f.protokoll, 6, "intern", { sichtbar: false });
  ok("STERNE: 0 und 6 Sterne werden abgewiesen, fremde Kennung auch", !BD.sterneDazu(v, { kennung: e1.id, sterne: 0 }) && !BD.sterneDazu(v, { kennung: e1.id, sterne: 6 }) && !BD.sterneDazu(v, { kennung: "K-01", sterne: 3 }));
  BD.sterneDazu(v, { zeitpunkt: "bedarf", kennung: e1.id, bereich: "Lager", kuerzel: "STERNPRUEF-KZ", sterne: 5 });
  BD.sterneDazu(v, { zeitpunkt: "bedarf", kennung: e1.id, bereich: "Verkauf", sterne: 4 });
  BD.sterneDazu(v, { zeitpunkt: "abnahme", kennung: e1.id, bereich: "Lager", sterne: 3 });
  BD.sterneDazu(v, { zeitpunkt: "bedarf", kennung: e2.id, bereich: "Lager", sterne: 1 });
  const z = BD.sterneZusammen(v, "bedarf");
  ok("STERNE: Durchschnitt und Anzahl je Kennung und Zeitpunkt", z[e1.id].schnitt === 4.5 && z[e1.id].anzahl === 2 && BD.sterneZusammen(v, "abnahme")[e1.id].schnitt === 3);
  const kp = A.kundenProtokoll(v, f, {}), kj = JSON.stringify(kp);
  ok("STERNE: im Bedarfsprotokoll beim Bedarf (Ø, Anzahl), ohne Kürzel und Fachbereich", ((kp.bereiche.find((x) => x.nr === 6) || { eintraege: [{}] }).eintraege[0].sterne || {}).schnitt === 4.5 && !kj.includes("STERNPRUEF-KZ") && !kj.includes("Verkauf"));
  ok("STERNE: interner Bedarf trägt seine Sterne nicht hinaus", !kp.bereiche.find((x) => x.nr === 6).eintraege.some((x) => x.id === e2.id));
  bs(v, f, "lager", "klein", { deckt: [e1.id] });
  const md = BA.erzeuge(v, null, f, {}, P);
  ok("STERNE: in der MD Ø und Anzahl, keine Kürzel", md.ok && md.md.includes("Sterne " + e1.id + ": beim Bedarf Ø 4,5 (2) · bei der Abnahme Ø 3 (1)") && !md.md.includes("STERNPRUEF-KZ"), md.md.match(/.*Sterne.*/g));
  const sb = A.sterneBogenExtern(v, f, {}, "abnahme");
  ok("STERNE: Bogen zum Ankreuzen nur mit freigegebenen Bedarfen, ohne Namen", sb.zeitpunkt === "abnahme" && sb.bedarfe.length === 1 && sb.bedarfe[0].id === e1.id && !JSON.stringify(sb).includes("STERNPRUEF"));
}

/* ── PAGES: node_modules nie im Depot (2026-10-08: ein eingecheckter Verweis node_modules → ../… brach den
   Jekyll-Bau von GitHub Pages ab, die Seite blieb auf dem alten Stand). „node_modules/" mit Schrägstrich
   sperrt nur ein Verzeichnis, keinen Verweis. ── */
{
  const gi = existsSync(join(WURZEL, ".gitignore")) ? readFileSync(join(WURZEL, ".gitignore"), "utf8").split(/\r?\n/) : [];
  ok("PAGES: .gitignore sperrt node_modules auch als Verweis (ohne Schrägstrich)", gi.includes("node_modules"), gi);
}


/* ── RAHMEN (Klaus 2026-11-13, Ja zu F1–F6, A1–A5, U1, U2 nach dem Rückwärtstest) ── */
{
  const RA = WN.rahmen;
  { const v = vorgang(); const f = F.aktuelle(v);
    const md = BA.erzeuge(v, null, f, {}, P).md;
    ok("RAHMEN: ohne Angaben sagt der Auftrag „noch nicht erfragt“ statt etwas anzunehmen", /## Rahmen\n- noch nicht erfragt/.test(md), md.match(/## Rahmen\n.*/));
    ok("RAHMEN: der Rahmen steht vor „Zu tun“", md.indexOf("## Rahmen") >= 0 && md.indexOf("## Rahmen") < md.indexOf("## Zu tun"));
    ok("KOPF: fassungsdatum im Kopf, kopfLesen liest es", /\nfassungsdatum: 2026-10-07\n/.test(md) && BA.kopfLesen(md).fassungsdatum === "2026-10-07");
    ok("KOPF: ohne Vorgänger steht „Gesamtauftrag“", /\*\*Gesamtauftrag:\*\*/.test(md)); }
  const v = kundenVorgang(); const f = F.aktuelle(v);
  ["android", "windows", "browser"].forEach((id) => RA.umschalten(f.protokoll, "geraete", id));
  RA.umschalten(f.protokoll, "offline", "immer"); RA.umschalten(f.protokoll, "datenort", "ordner");
  RA.umschalten(f.protokoll, "sicherung", "verschluesselt"); RA.umschalten(f.protokoll, "eigene", "ablageort");
  RA.sicher(f.protokoll).eigeneText = "Buchhaltung von KUNDE-PRUEFWORT-4Z";
  RA.sicher(f.protokoll).budgetEuro = 300;
  ok("RAHMEN: unbekannte Wahl wird abgewiesen", RA.umschalten(f.protokoll, "geraete", "toaster") === false && !RA.von(f.protokoll).geraete.includes("toaster"));
  RA.umschalten(f.protokoll, "offline", "nein"); RA.umschalten(f.protokoll, "offline", "immer");
  ok("RAHMEN: „ohne Internet“ hat genau eine Wahl", RA.von(f.protokoll).offline === "immer");
  const n1 = RA.nichtNeu(v, f.protokoll, "Keine Daten in einer fremden Cloud");
  const n2 = RA.nichtNeu(v, f.protokoll, "Intern: nie selbst versenden"); n2.sichtbar = false;
  ok("NICHT: Kennungen N-01, N-02 aus dem Zähler des Vorgangs", n1.id === "N-01" && n2.id === "N-02");
  const bed = BD.bedarfe(f.protokoll); bed[0].handeln = "vorschlagen";
  const b8 = BD.eintragNeu(v, f.protokoll, 8, "Das System muss die Seite am Handy lesbar zeigen");
  const b8o = BD.eintragNeu(v, f.protokoll, 8, "Das System muss ohne Netz starten");
  f.umfang.bausteine[0].deckt.push(b8.id); f.umfang.bausteine[0].faktoren = ["offline"];
  const r = BA.erzeuge(v, null, f, {}, P); const md = r.md || "";
  ok("RAHMEN: Bauauftrag wird erzeugt", r.ok, r.grund || r.fund);
  const rahmen = (md.split("## Rahmen")[1] || "").split("## Zu tun")[0];
  ok("RAHMEN: Geräte, offline, Datenort, Sicherung, eigene Programme im Rahmen",
    /- Geräte: Android-Handy, Windows-PC, im Browser/.test(rahmen) && /- Ohne Internet: ja, alles Wichtige geht ohne Internet/.test(rahmen) && /- Daten liegen: eigener Ordner/.test(rahmen) && /- Sicherung: verschlüsselt/.test(rahmen) && /- Eigene Programme: gemeinsamer Ablageort; Buchhaltung von ⟦KUNDE-1⟧/.test(rahmen), rahmen);
  ok("RAHMEN: Kundendaten im Freitext sind verdeckt", !md.includes("KUNDE-PRUEFWORT-4Z"));
  ok("HANDELN: „schlägt vor“ steht mit Kennung im Rahmen", rahmen.includes("- Schlägt vor, der Kunde bestätigt: " + bed[0].id));
  ok("NICHT: beide Punkte als „Nicht bauen“ im Rahmen (auch der interne — der Auftrag geht an die eigene Sitzung)", rahmen.includes("N-01 Keine Daten in einer fremden Cloud") && rahmen.includes("N-02"));
  ok("BUDGET: ohne „Euro“ kein Budget im Auftrag", !/Budget-Rahmen/.test(md) && !/budgetEuro/.test(md));
  const mdE = BA.erzeuge(v, null, f, { euro: true }, P).md;
  ok("BUDGET: mit „Euro“ steht der Budget-Rahmen im Rahmen", /- Budget-Rahmen des Kunden: 300 € einmalig/.test(mdE), (mdE.match(/.*Budget.*/) || [""])[0]);
  ok("ABNAHME: Bereich 8 steht als Abnahme unter seinem Baustein", md.includes("- " + f.umfang.bausteine[0].id + " · ") && md.includes("  - Abnahme " + b8.id + ": Das System muss die Seite am Handy lesbar zeigen"));
  ok("ABNAHME: Bereich 8 ohne Baustein wird trotzdem genannt", md.includes("- ohne Baustein (trotzdem abnehmen):") && md.includes("  - " + b8o.id + ": Das System muss ohne Netz starten"));
  ok("VORLAGE: je Baustein Vorlage mit Wiederverwendung und Faktoren", /Vorlage Mein-Rezeptbuch-Page, Workfloh-PDF-Page \(50 % wiederverwendet\) · Faktoren Offline ×1,15/.test(md), (md.match(/.*Vorlage.*/) || [""])[0]);
  const stand = (md.split("## Vollständiger Stand (zum Einlesen)")[1] || "");
  ok("STAND: nur noch JSON, keine Liste der Einträge davor", /^\n```json\n/.test(stand) && !/\n- B-\d+ \[Bereich/.test(md), stand.slice(0, 80));
  const j = BA.einlesen(md, P);
  ok("STAND: JSON trägt Rahmen, „nicht“ und handeln", j.ok && j.stand.rahmen.geraete.length === 3 && j.stand.nicht.length === 2 && j.stand.bedarf.some((o) => o.handeln === "vorschlagen"));
  const w = kopie(v); const back = BA.standAnwenden(j.stand, F.aktuelle(w), w, P).fassung;
  const ra2 = RA.von(back.protokoll);
  ok("STAND: Einlesen bringt Rahmen, Klartext, „nicht“, handeln und Budget zurück",
    ra2.geraete.join() === "android,windows,browser" && ra2.eigeneText === "Buchhaltung von KUNDE-PRUEFWORT-4Z" && ra2.budgetEuro === 300 &&
    back.protokoll.nicht.length === 2 && BD.bedarfe(back.protokoll)[0].handeln === "vorschlagen", ra2);
  const kp = A.kundenProtokoll(v, f, {});
  ok("KUNDENBLATT: Rahmen und sichtbares „nicht gewünscht“ stehen da, das interne nicht", kp.rahmen.some((x) => x.feld === "geraete") && kp.nicht.length === 1 && kp.nicht[0].id === "N-01");
  ok("KUNDENBLATT: Budget nie auf dem Kundenblatt", !JSON.stringify(kp).includes("300") && !/budget/i.test(JSON.stringify(kp)));
  f.protokoll.bereiche[10].sichtbar = false;
  ok("KUNDENBLATT: Bereich 10 ausgeblendet → keine Geräte", !A.kundenProtokoll(v, f, {}).rahmen.some((x) => x.feld === "geraete"));
  const s = R.schaetze(f);
  ok("BUDGET: Schätzung über 300 € wird gemeldet", RA.budget(f, s).ueber === true && RA.budget(f, s).budgetCent === 30000);
  RA.sicher(f.protokoll).budgetEuro = null;
  ok("BUDGET: ohne Angabe keine Meldung", RA.budget(f, s) === null);
  ok("SCHLÜSSIG: Muss mit Baustein und vorhandene Kennungen → schlüssig", RA.schluessig(f).ok, RA.schluessig(f));
  bed[1].prio = "muss"; f.umfang.bausteine[0].deckt.push("B-99");
  const sl = RA.schluessig(f);
  ok("SCHLÜSSIG: Muss ohne Baustein und verwaiste Kennung werden gemeldet", !sl.ok && sl.mussOhne.includes(bed[1].id) && sl.verwaist.some((x) => x.bedarf === "B-99"), sl);
  ok("KATALOG: vier neue Bausteine (Plattform, verschlüsselte Ablage, Kalender, Postfach)", ["plattform", "tresor", "kalender", "postfach"].every((id) => R.katalogVon(null, id)));
  const alt = { protokoll: BD.leeresProtokoll() };
  ok("ALT: Fassung ohne Rahmen bricht nichts", RA.von(alt.protokoll).geraete.length === 0 && RA.nicht(alt.protokoll).length === 0 && !RA.erfragt(alt.protokoll));
  const appQ = readFileSync(join(WURZEL, "assets/app.js"), "utf8");
  ok("KATALOG: gespeicherte Tabellen bekommen neue Vorgabe-Bausteine dazu, eigene bleiben", /bausteine: t && Array\.isArray\(t\.bausteine\) \? fehlendeDazu\(t\.bausteine, WN\.BAUSTEINE\)/.test(appQ));
}


/* ── RAHMEN 2 (Klaus 2026-11-13: Budget auch als Rate, Abgleich zwischen Geräten, Ort der KI) ── */
{
  const RA = WN.rahmen;
  const v = kundenVorgang(); const f = F.aktuelle(v);
  const s = R.schaetze(f);
  RA.sicher(f.protokoll).budgetMonatEuro = 50; RA.sicher(f.protokoll).budgetMonate = 36;
  const b1 = RA.budget(f, s, 24);
  ok("BUDGET2: Rate × Laufzeit ergibt den Gegenwert (50 € × 36 = 1.800 €)", b1 && b1.budgetCent === 180000 && b1.monate === 36 && !b1.laufzeitGeschaetzt, b1);
  RA.sicher(f.protokoll).budgetEuro = 500;
  ok("BUDGET2: einmalig + Rate werden zusammengezählt (500 + 1.800)", RA.budget(f, s, 24).budgetCent === 230000);
  RA.sicher(f.protokoll).budgetMonate = null;
  const b2 = RA.budget(f, s, 24);
  ok("BUDGET2: ohne Laufzeit gilt der Zeitraum der Kosten-Nutzen-Rechnung und wird als angenommen gekennzeichnet", b2.monate === 24 && b2.laufzeitGeschaetzt && b2.budgetCent === 50000 + 120000, b2);
  RA.sicher(f.protokoll).budgetMonate = 36; RA.sicher(f.protokoll).budgetWartung = true;
  const md = BA.erzeuge(v, null, f, { euro: true }, P).md;
  ok("BUDGET2: der Auftrag nennt einmalig + Rate mit Laufzeit und Wartung", /- Budget-Rahmen des Kunden: 500 € einmalig \+ 50 € im Monat über 36 Monate \(Rate, gilt den Kaufpreis ab, Wartung inbegriffen\)/.test(md), (md.match(/.*Budget-Rahmen.*/) || [""])[0]);
  ok("BUDGET2: ohne „Euro“ steht keine Rate im Auftrag", !/im Monat über|budgetMonat/.test(BA.erzeuge(v, null, f, {}, P).md));
  ok("BUDGET2: Rate nie auf dem Kundenblatt", !/budget|1800|50 €/i.test(JSON.stringify(A.kundenProtokoll(v, f, {}))));
  ["android", "windows"].forEach((id) => RA.umschalten(f.protokoll, "geraete", id));
  ok("ABGLEICH: mehrere Geräte ohne Abgleich-Baustein → Hinweis", RA.hinweise(f).some((x) => x.art === "abgleich"));
  RA.umschalten(f.protokoll, "abgleich", "eins");
  ok("ABGLEICH: „ein Gerät reicht“ → kein Hinweis", !RA.hinweise(f).some((x) => x.art === "abgleich"));
  RA.umschalten(f.protokoll, "abgleich", "sofort");
  bs(v, f, "abgleich", "mittel", { deckt: [] });
  ok("ABGLEICH: mit Baustein „abgleich“ → kein Hinweis", !RA.hinweise(f).some((x) => x.art === "abgleich"));
  ok("ABGLEICH: Katalog-Baustein mit Vorlage", !!R.katalogVon(null, "abgleich") && /Familienakte/.test(R.katalogVon(null, "abgleich").vorlage));
  f.umfang.bausteine[0].faktoren = ["ki"];
  ok("KI: Faktor KI ohne Angabe zum Ort → Hinweis", RA.hinweise(f).some((x) => x.art === "ki-ort"));
  RA.umschalten(f.protokoll, "ki", "keine");
  ok("KI: Faktor KI, obwohl „keine KI“ → Hinweis", RA.hinweise(f).some((x) => x.art === "ki-keine"));
  RA.umschalten(f.protokoll, "ki", "wahl");
  ok("KI: mit Angabe kein Hinweis", !RA.hinweise(f).some((x) => /^ki/.test(x.art)));
  const md2 = BA.erzeuge(v, null, f, { euro: true }, P).md;
  const rahmen = (md2.split("## Rahmen")[1] || "").split("## Zu tun")[0];
  ok("RAHMEN2: Abgleich und KI stehen im Rahmen", rahmen.includes("- Abgleich zwischen Geräten: ja, sofort (z. B. Tablet → Küche)") && rahmen.includes("- KI: beides — der Nutzer wählt in der App"), rahmen);
  const j = BA.einlesen(md2, P); const w = kopie(v); delete F.aktuelle(w).protokoll.rahmen;
  const ra2 = RA.von(BA.standAnwenden(j.stand, F.aktuelle(w), w, P).fassung.protokoll);
  ok("RAHMEN2: Einlesen bringt Abgleich, KI, Rate, Laufzeit und Wartung zurück", ra2.abgleich === "sofort" && ra2.ki === "wahl" && ra2.budgetMonatEuro === 50 && ra2.budgetMonate === 36 && ra2.budgetWartung === true, ra2);
  ok("RAHMEN2: Kundenblatt zeigt Abgleich und KI", ["abgleich", "ki"].every((k) => A.kundenProtokoll(v, f, {}).rahmen.some((x) => x.feld === k)));
}

/* ── TEXTE (DE/EN) ── */
{
  const app = readFileSync(join(WURZEL, "assets/app.js"), "utf8");
  const fehlt = [...app.matchAll(/\bt\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => JSON.parse('"' + m[1] + '"')).filter((s) => !WN.EN[s]);
  ok("TEXTE: jeder t(\"…\") hat einen englischen Eintrag", fehlt.length === 0, fehlt.slice(0, 5));
  ok("TEXTE: Bereiche haben DE und EN", WN.BEREICHE.length === 18 && WN.BEREICHE.every((b) => b.name.de && b.name.en));
  ok("TEXTE: Definition steht wörtlich in der App", WN.DEFINITION.de.startsWith("Das Bedarfsprotokoll ist eine strukturierte Dokumentation zur Erfassung, Beschreibung und Bewertung"));
}

/* ── PWA: Vorrat, ?v=, Cache-Bump ── */
{
  const sw = readFileSync(join(WURZEL, "sw.js"), "utf8");
  const idx = readFileSync(join(WURZEL, "index.html"), "utf8");
  const core = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
  const fehlend = core.filter((u) => u !== "./" && !existsSync(join(WURZEL, u.replace(/\?.*$/, ""))));
  ok("PWA: jede Datei im Vorrat gibt es", fehlend.length === 0, fehlend);
  const lokal = [...idx.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:)?\/\//.test(u));
  const nichtImVorrat = lokal.filter((u) => u !== "manifest.json" && !core.includes(u));
  ok("PWA: jede Datei der Seite steht im Vorrat (gleiches ?v=)", nichtImVorrat.length === 0, nichtImVorrat);
  ok("PWA: keine CDN, keine fremde Adresse in der Seite", !/(?:src|href)="https?:/.test(idx));
  const man = JSON.parse(readFileSync(join(WURZEL, "manifest.json"), "utf8"));
  ok("PWA: Manifest standalone, Name „Workflow Bedarfsanalyse“, short_name „Bedarfsanalyse“", man.display === "standalone" && man.name === "Workflow Bedarfsanalyse" && man.short_name === "Bedarfsanalyse");
  ok("PWA: Icons 192 und 512 vorhanden", man.icons.some((i) => i.sizes === "192x192") && man.icons.some((i) => i.sizes === "512x512") && man.icons.every((i) => existsSync(join(WURZEL, i.src))));
  const stand = JSON.parse(readFileSync(join(WURZEL, "tests/cache-stand.json"), "utf8"));
  const h = createHash("sha256");
  core.filter((u) => u !== "./").sort().forEach((u) => h.update(u + "\0").update(readFileSync(join(WURZEL, u.replace(/\?.*$/, "")))));
  const jetzt = h.digest("hex");
  const version = sw.match(/CACHE_VERSION = "([^"]+)"/)[1];
  ok("CACHE: Vorrat geändert → CACHE_VERSION erhöht (node tools/cache-stand.mjs)", jetzt === stand.sha || version !== stand.version, { version, stand: stand.version });
  ok("CACHE: tests/cache-stand.json ist nachgezogen", jetzt === stand.sha && version === stand.version, "node tools/cache-stand.mjs");
  const speicher = readFileSync(join(WURZEL, "assets/app.js"), "utf8");
  ok("SPEICHER: app-eigene Namen (WorkflowNeeds1, workflowneeds_*), nicht toolpoint_lang", /DB_NAME = "WorkflowNeeds1"/.test(speicher) && !/toolpoint_lang/.test(speicher));
}

/* ── MANIFEST-ID: Chrome löst `id` gegen den URSPRUNG auf, nicht gegen den App-Ordner (Klaus 2026-10-18) ──
   Alle Apps liegen auf https://lausiklauskn-png.github.io/<Repo>/. Mit "id": "./" wird daraus
   https://lausiklauskn-png.github.io/ — für JEDE App, die es so schreibt. Chrome hält dann
   verschiedene Apps für EINE („bereits installiert", „App konnte nicht geöffnet werden").
   Gemessen an chrome://webapks: zehn Apps mit derselben Manifest Id. Gerechnet wird wie Chrome. */
{
  const chromeId = (id, startUrl, manifestUrl) => new URL(id, new URL(startUrl, manifestUrl).origin).href;
  const BASIS = "https://lausiklauskn-png.github.io/Workflow-Needs/";
  ok("MANIFEST-ID: Rechnung wie Chrome — \"./\" landet auf dem Ursprung, nicht im App-Ordner",
    chromeId("./", "./index.html", BASIS + "manifest.json") === "https://lausiklauskn-png.github.io/"
    && chromeId("/Workflow-Needs/index.html", "./index.html", BASIS + "manifest.json") === BASIS + "index.html"
    && chromeId("index.html", "./index.html", BASIS + "manifest.json") === "https://lausiklauskn-png.github.io/index.html");
  const mf = JSON.parse(readFileSync(join(WURZEL, "manifest.json"), "utf8"));
  const start = new URL(mf.start_url, BASIS + "manifest.json");
  const bereich = new URL(mf.scope || "./", start).href;
  const id = mf.id ? chromeId(mf.id, mf.start_url, BASIS + "manifest.json") : start.origin + start.pathname;
  ok("MANIFEST-ID: die id liegt im eigenen Bereich (" + bereich + ")", id.startsWith(bereich), { id: mf.id, aufgeloest: id });
  ok("MANIFEST-ID: die id ist der Pfad der Start-Adresse ohne Anhängsel", id === start.origin + start.pathname, { id, start: start.href });
}

/* ── KNOTEN: SBKIM-Knoten mit Netz-Einstellung (2026-10-13) ──
   Die 13 Module sind byte-1:1 aus Sage (49fb020, dieselben Pins wie im Sende-Prüfer).
   Wer ein Modul neu kopiert, zieht hier den Pin nach. */
const KNOTEN_PINS = {
  "modules/01_storage.js": "5a5a4bf64dfcc107da7ed70fb755d7db5cce7d80e963b3e2fbc2004537747820",
  "modules/02_spore.js": "0cbf0664e2a79f1301c03e52f7ac0030d4b2961f03b97b38e8634827a52353c5",
  "modules/03_embedding.js": "2e31baa09a2959c95efff8eecd224e8343e75695b4b293aa35209d8f96d1f3b5",
  "modules/04_match.js": "721eecc3c0d6ea4c259259e6071215ec1cd16f1c43c87b42ce9e72e9a0b5e41c",
  "modules/05_anastomose.js": "255ac79aeb3b0203e92f0cebd0a905e47c488b43efe18f41332a7d35520bbf23",
  "modules/05b_nostr_relay.js": "37eee5b196b3efad57131edd1cc3c0ee23acb97b5ca40740d6a0771db4b4a421",
  "modules/07_apoptose.js": "0acdd6ab2d95e131fa6953061cc0e95a2396e05fff091a7dc690b2668a4c035a",
  "modules/15_membran.js": "829a5bc01976b59c5ce428125314b87b314b6212cd5a473634c2d22c02579397",
  "modules/16_siegel.js": "d26a262f593a75c44d22377059d4d076e4455e9f6bcc68b0c2ea992cd3380d37",
  "modules/16b_andock_wizard.js": "c415eafdb1b660a5256e19957c667074b64b0c3990cc8acc4daeeef34a57e85d",
  "modules/23_rendezvous.js": "5aa8262638eeaf70f5e5563592a730f240a95ed80daf41a4df5d7d51824afb74",
  "modules/23_rendezvous_ui.js": "66b2c6b95d27e35cb3b9697a5edc3250dfb50eb960375f9a68ab696ab05b82d2",
  "modules/noble-secp256k1.js": "8f3879ca422c4fdfe7ca0361688636fa7cc550a59bd94d512ed6ec79aa3d55d1"
};
{
  const falsch = Object.keys(KNOTEN_PINS).filter((f) => !existsSync(join(WURZEL, f)) || sha(f) !== KNOTEN_PINS[f]);
  ok("KNOTEN: die 13 Module sind byte-gleich mit Sage", falsch.length === 0, falsch);
  const idx = readFileSync(join(WURZEL, "index.html"), "utf8");
  const kopf = idx.split("</head>")[0];
  const suffixAt = kopf.search(/<script>\s*window\.SBKIM_DB_SUFFIX\s*=\s*"workflowneeds"\s*;?\s*<\/script>/);
  const erstesSkript = kopf.search(/<script(?![^>]*>\s*window\.SBKIM_DB_SUFFIX)/);
  ok("KNOTEN: Schublade „workflowneeds“ steht im <head> vor jedem anderen Skript", suffixAt >= 0 && (erstesSkript < 0 || suffixAt < erstesSkript), { suffixAt, erstesSkript });
  const glue = readFileSync(join(WURZEL, "assets/sbkim-init.js"), "utf8");
  ok("KNOTEN: Klebstoff nutzt dieselbe Schublade", /dbSuffix:\s*"workflowneeds"/.test(glue));
  const kette = (glue.match(/var KANON = \[([\s\S]*?)\n\s*\];/) || [])[1] || "";
  const glieder = kette.split("\n").map((z) => z.replace(/\/\/.*$/, "").trim()).filter((z) => z.startsWith("["));
  const ohneKomma = glieder.slice(0, -1).filter((z) => !z.endsWith(","));
  ok("KNOTEN: zwischen den Kettengliedern steht je ein Komma", glieder.length === 14 && ohneKomma.length === 0, { glieder: glieder.length, ohneKomma });
  const namen = glieder.map((z) => (z.match(/"([^"]+\.js)"/) || [])[1]);
  const pflicht = Object.keys(KNOTEN_PINS).filter((f) => f !== "modules/noble-secp256k1.js").concat(["assets/siegel-inhalt.js"]);
  ok("KNOTEN: die Kette lädt jedes Pflicht-Modul und die Identität", pflicht.every((f) => namen.includes(f)), pflicht.filter((f) => !namen.includes(f)));
  // Prüfliste vor dem KI-Richter (Sage Bau 04.J, 2026-10-14): ohne sie läuft der Richter in Modul 04 nicht
  ok("KNOTEN: die Prüfliste (assets/pruefer-mail.js) lädt direkt nach Modul 04", namen.indexOf("assets/pruefer-mail.js") === namen.indexOf("modules/04_match.js") + 1, namen);
  ok("KNOTEN: assets/pruefer-mail.js byte-1:1 aus dem Auslieferungsprüfer (Pin)", existsSync(join(WURZEL, "assets/pruefer-mail.js")) && sha("assets/pruefer-mail.js") === "cdf3ca7881bfa68763a2c0be7436d35a65bea4dbd03f606e02eaec5c613632d7");
  ok("KNOTEN: 05b als ES-Modul, kein Modul 17", /\["module",\s*"modules\/05b_nostr_relay\.js"\]/.test(kette) && !/17_/.test(kette) && !/17_/.test(idx));
  ok("KNOTEN: die Identität steht vor dem Andock-Werkzeug", namen.indexOf("assets/siegel-inhalt.js") >= 0 && namen.indexOf("assets/siegel-inhalt.js") < namen.indexOf("modules/16b_andock_wizard.js"));
  const sw = readFileSync(join(WURZEL, "sw.js"), "utf8");
  const core = JSON.parse(sw.match(/const CORE = (\[[\s\S]*?\]);/)[1]);
  const imVorrat = core.filter((u) => /^modules\/(?!25_)/.test(u) || /siegel-inhalt/.test(u));
  ok("KNOTEN: kein SBKIM-Modul im Installations-Vorrat (der Worker legt sie beim ersten Abruf ab)", imVorrat.length === 0, imVorrat);
  ok("KNOTEN: der Worker legt gleich-ursprüngliche Abrufe ab", /r\.status === 200\)\s*\{[^}]*caches\.open\(CACHE_VERSION\)[^}]*c\.put/.test(sw));
  ok("KNOTEN: keine fremde Herkunft (allowedOrigins leer)", /allowedOrigins:\s*\[\]/.test(glue));
  ok("KNOTEN: Siegel-Band „WORKFLOW NEEDS“ im Badge-Platz der Kopfleiste", /ribbonText:\s*"WORKFLOW NEEDS"/.test(glue) && /badgeSelector:\s*"#siegel-platz"/.test(glue));
  ok("KNOTEN: beim Start keine eigene Identität erzwungen (kein ensureIdentity)", !/ensureIdentity\s*\(/.test(glue.replace(/\/\*[\s\S]*?\*\//g, "")));
  ok("KNOTEN: Gerätename über den Klebstoff ins Verbinden-Panel", /setAttribute\("data-sbkim-geraetename"/.test(glue) && /getElementById\("sbkim-rdv-panel"\)/.test(glue));
  const leiste = ["id=\"netzleiste\"", "id=\"lamp-alive\"", "id=\"lamp-traffic\"", "id=\"lamp-fremd\"", "id=\"siegel-platz\"", "data-sbkim-mycel-platz"];
  ok("KNOTEN: die Kopfleiste trägt Lampen, Siegel-Platz und Mycel-Platz", leiste.every((x) => idx.includes(x)), leiste.filter((x) => !idx.includes(x)));
  const fenster = {}; new Function("window", readFileSync(join(WURZEL, "assets/siegel-inhalt.js"), "utf8"))(fenster);
  const W = fenster.SBKIM_SIEGEL_WIZ || {};
  const d = String(W.domainDescription || "");
  ok("KNOTEN: Beschreibung beginnt mit dem eigenen Namen", d.startsWith("Workflow Bedarfsanalyse (Workflow-Needs)"));
  ok("KNOTEN: Beschreibung nennt Zweck, 18 Bereiche, SBKIM, Mycel, Sage-Protokol, Knoten", ["ZWECK", "18 Bereichen", "SBKIM", "Mycel", "Sage-Protokol", "Knoten", "WorkFloh"].every((w) => d.includes(w)));
  ok("KNOTEN: Beschreibung trägt keinen Betrag, keinen Stundensatz, keine Kundenadresse", !/\d+\s*(€|EUR|Euro)|€\s*\d|Stundensatz|\d+\s*€\/h|@|⟦KUNDE/.test(d));
  ok("KNOTEN: Endpunkt ist die eigene Adresse", W.endpoint === "https://lausiklauskn-png.github.io/Workflow-Needs/" && W.nodeName === "Workflow Bedarfsanalyse");
}

console.log(`kern: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
