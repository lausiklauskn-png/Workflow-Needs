/* Proben im echten Browser. node tests/browser.mjs
   Rückgabe 0 = grün · 1 = rot · 2 = nicht lauffähig (kein playwright-core
   oder kein Chromium) — „nicht lauffähig" ist NIE grün. */
import { findeChromium } from "./chromium-finden.mjs";
import { starteServer } from "./server.mjs";

let chromium;
try { ({ chromium } = await import("playwright-core")); } catch { console.log("nicht lauffähig: playwright-core fehlt (npm install)"); process.exit(2); }
const pfad = findeChromium();
if (!pfad) { console.log("nicht lauffähig: kein Chromium gefunden"); process.exit(2); }

let gruen = 0, rot = 0;
function ok(name, wahr, mehr) {
  if (wahr) gruen++;
  else { rot++; console.log("ROT  " + name + (mehr !== undefined ? "  — " + (typeof mehr === "string" ? mehr : JSON.stringify(mehr)) : "")); }
}

const { server, url } = await starteServer();
const browser = await chromium.launch({ executablePath: pfad });
const fehler = [];
async function seite(breite, opts) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: breite, height: 900 } }, opts || {}));
  const p = await ctx.newPage();
  p.on("pageerror", (e) => fehler.push(e.message));
  return { ctx, p };
}
async function reiter(p, r) { await p.click(`[data-reiter="${r}"]`); }
/* Drucken ohne Dialog: window.print wird gestellt, das Blatt bleibt in #druck */
async function druck(p, knopf) {
  await p.evaluate(() => { window.print = () => { window.__gedruckt = (window.__gedruckt || 0) + 1; }; });
  await p.click(knopf);
  return p.evaluate(() => ({ text: document.getElementById("druck").textContent, html: document.getElementById("druck").innerHTML,
    h1: (document.querySelector("#druck h1") || {}).textContent || "", unterschriften: document.querySelectorAll("#druck .unterschriften > div").length,
    gedruckt: window.__gedruckt || 0 }));
}

try {
  /* ── Start mit Beispiel ── */
  const { ctx, p } = await seite(1300);
  await p.goto(url);
  await p.waitForSelector("body[data-bereit]");
  ok("START: Beispiel „Boutique“ liegt beim ersten Öffnen da", await p.locator("[data-vorgang]").count() === 1);
  ok("START: Titel heißt „Workflow Bedarfsanalyse“", (await p.title()) === "Workflow Bedarfsanalyse");
  ok("START: Modul 25 ist geladen", await p.evaluate(() => !!window.SbkimPseudonym) && await p.locator("[data-modul25-fehlt]").count() === 0);

  /* Firmendaten und ein auffälliger Satz */
  await reiter(p, "einstellungen");
  await p.fill('[data-firma="name"]', "Werkstatt Prüf-Firma");
  await p.fill('[data-firma="kontakt"]', "kontakt@werkstatt.example");
  await reiter(p, "umfang");
  await p.fill("#satz-vorgang", "73"); await p.press("#satz-vorgang", "Tab");
  ok("SATZ: abweichender Satz steht mit beiden Zahlen da", (await p.textContent("[data-satz-abweichung]")).includes("73") && (await p.textContent("[data-satz-abweichung]")).includes("80"));

  /* ── Stufe 1: interner Eintrag und Notiz ── */
  await reiter(p, "bedarf");
  await p.fill('[data-neu-eintrag="1"]', "INTERN-PRUEFWORT-7Q"); await p.click('[data-dazu="1"]');
  const neu = p.locator('[data-bereich="1"] [data-eintrag]').last();
  await neu.locator("[data-sichtbar]").uncheck();
  ok("BEDARF: interner Eintrag ist sichtbar abgesetzt (Schloss, gestrichelt, Hinweis)", (await neu.getAttribute("class")).includes("intern") && (await neu.textContent()).includes("erscheint nicht im Kundenausdruck") && (await neu.textContent()).includes("🔒"));
  await p.fill('[data-notiz="2"]', "NOTIZ-PRUEFWORT-3K");
  await p.locator('[data-notiz="2"]').blur();
  ok("BEDARF: Fortschritt „n von 18 ausgefüllt“", /\d+ von 18 ausgefüllt/.test(await p.textContent("[data-fortschritt]")));
  const prot = await druck(p, "#druck-protokoll");
  ok("PROTOKOLL: Druck wurde angestoßen", prot.gedruckt === 1);
  ok("PROTOKOLL: interner Eintrag weder sichtbar noch im DOM des Druckblatts", !prot.html.includes("INTERN-PRUEFWORT-7Q"));
  ok("PROTOKOLL: interne Notiz weder sichtbar noch im DOM", !prot.html.includes("NOTIZ-PRUEFWORT-3K"));
  ok("PROTOKOLL: interner Bereich-Eintrag (B-05) fehlt", !prot.html.includes("Vorgänger-Agentur"));
  ok("PROTOKOLL: Titel „Bedarfsprotokoll“, nirgends „Analyse“", prot.h1 === "Bedarfsprotokoll" && !/analyse/i.test(prot.text));
  ok("PROTOKOLL: keine Stunden-Schätzung und kein Preis", !/Stundensatz|netto|Kosten|73,00|\d+–\d+[,\d]* h\b/.test(prot.text), prot.text.match(/.{0,30}(Stundensatz|netto|Kosten|73,00).{0,30}/));
  ok("PROTOKOLL: Firmendaten im Kopf, zwei Unterschriftsfelder, Kennungen", prot.text.includes("Werkstatt Prüf-Firma") && prot.unterschriften === 2 && prot.text.includes("B-06"));
  ok("PROTOKOLL: Kennungslücken bleiben (B-05 fehlt, B-04 und B-06 stehen)", !/B-05(?!\d)/.test(prot.text) && /B-04(?!\d)/.test(prot.text) && /B-06(?!\d)/.test(prot.text), prot.text.match(/B-\d\d/g));
  const ana = await druck(p, "#druck-analyse");
  ok("ANALYSE: interner Eintrag und Notiz stehen drin", ana.html.includes("INTERN-PRUEFWORT-7Q") && ana.html.includes("NOTIZ-PRUEFWORT-3K"));
  ok("ANALYSE: überschrieben „INTERN, nicht an den Kunden“, Titel nicht „Bedarfsprotokoll“", ana.text.includes("INTERN, nicht an den Kunden") && ana.h1 === "Bedarfsanalyse" && !ana.text.includes("Bedarfsprotokoll"));
  await p.click("#vorschau-protokoll");
  const vs = await p.evaluate(() => ({ kopf: document.querySelector("#vorschau .vorschau-kopf").textContent, blatt: document.querySelector("#vorschau .blatt").textContent, n: document.querySelector("[data-ausgeblendet]").dataset.ausgeblendet }));
  ok("VORSCHAU: „N Punkte sind ausgeblendet“ steht in der Vorschau, nicht auf dem Blatt", /\d+ Punkte sind ausgeblendet/.test(vs.kopf) && !vs.blatt.includes("ausgeblendet") && Number(vs.n) >= 3, vs.n);
  ok("VORSCHAU: zeigt genau das Kundenblatt", !vs.blatt.includes("INTERN-PRUEFWORT-7Q") && vs.blatt.includes("Bedarfsprotokoll"));
  await p.keyboard.press("Escape");

  /* ── Angebot und Nachtrag: kein Satz ── */
  await reiter(p, "angebot");
  const an = await druck(p, "#druck-angebot");
  const SATZ = /(^|[^\d.,])73(,00)? ?€|Stundensatz|€\/h/;
  ok("ANGEBOT: kein Stundensatz (gestellt 73 €)", !SATZ.test(an.text), an.text.match(/.{0,30}73.{0,30}/g));
  ok("ANGEBOT: Firmendaten und beide Unterschriftsfelder", an.text.includes("Werkstatt Prüf-Firma") && an.unterschriften === 2);
  ok("ANGEBOT: keine Stunden, Faktoren, Wiederverwendung, Markt, Kosten-Nutzen", !/Faktor|Wiederverwendung|Markt|Nutzen|Puffer| h\b/.test(an.text), an.text.match(/.{0,20}(Faktor|Wiederverwendung|Markt|Nutzen|Puffer| h\b).{0,20}/));
  ok("ANGEBOT: Netto, USt, Brutto (Regelbesteuerung)", an.text.includes("Summe netto") && an.text.includes("Umsatzsteuer 19 %") && an.text.includes("Gesamt brutto"));
  ok("ANGEBOT: „Alle Zeitangaben sind Schätzungen“ und Verweis auf die Fassung", an.text.includes("Alle Zeitangaben sind Schätzungen") && an.text.includes("Bedarfsprotokoll, Fassung 3"));
  ok("ANGEBOT: Bausteine unter der Grenzlinie stehen als „später / optional“", an.text.includes("Später / optional") && an.text.includes("Datenübernahme"));
  await reiter(p, "fassungen");
  const na = await druck(p, "#druck-nachtrag");
  ok("NACHTRAG: kein Stundensatz (gestellt 73 €)", !SATZ.test(na.text), na.text.match(/.{0,30}73.{0,30}/g));
  ok("NACHTRAG: Titel, Unterschied, Termin, zwei Unterschriften, Satz für den Kunden", /Nachtrag zu AN-\d{4}-\d{4} \(Fassung 3\)/.test(na.h1) && na.text.includes("Unterschied") && na.text.includes("Neuer Termin") && na.unterschriften === 2 && na.text.includes("Mit Ihrer Unterschrift gilt Fassung 3"));
  ok("NACHTRAG: keine Satz-Zeile aus dem Vergleich", !/Satz \d/.test(na.text));

  /* § 19 */
  await reiter(p, "einstellungen"); await p.check("#ust-p19");
  await reiter(p, "angebot");
  const an19 = await druck(p, "#druck-angebot");
  ok("UST: § 19 → Hinweis, keine USt-Zeile", an19.text.includes("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet") && !an19.text.includes("Umsatzsteuer 19 %"));
  await reiter(p, "einstellungen"); await p.check("#ust-regel");

  /* ── Vergleich und Bauauftrag ── */
  await reiter(p, "fassungen");
  const akt = await p.$$eval("[data-vg-baustein]", (z) => z.map((x) => x.dataset.aktion));
  ok("VERGLEICH: F2→F3 zeigt NEU BAUEN, ANPASSEN, ENTFERNEN", akt.includes("NEU BAUEN") && akt.includes("ANPASSEN") && akt.includes("ENTFERNEN"), akt);
  ok("VERGLEICH: Satzänderung als eigene Zeile", await p.locator("[data-vg-satz]").count() === 1);
  ok("BAUAUFTRAG: Haken Stunden an, Euro aus (Vorgabe)", await p.isChecked("#md-stunden") && !(await p.isChecked("#md-euro")));
  ok("BAUAUFTRAG: zeigt vor dem Speichern „verdeckt: ja“", (await p.getAttribute("[data-verdeckt]", "data-verdeckt")) === "ja");
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#md-speichern")]);
  const fs = await import("node:fs");
  const md = fs.readFileSync(await dl.path(), "utf8");
  ok("BAUAUFTRAG: Datei heißt Bauauftrag-V-…-F3.md", /^Bauauftrag-V-\d{4}-\d{4}-F3\.md$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  ok("BAUAUFTRAG: keine Kundendaten (Firma, Ansprechpartnerin, Mail)", !md.includes("Boutique Beispiel") && !md.includes("Erika Muster") && !md.includes("boutique.example"));
  ok("BAUAUFTRAG: „Weitere Namen“ verdeckt (Lindenstraße-Passage)", !md.includes("Lindenstraße"));
  ok("BAUAUFTRAG: kein €-Betrag, kein Satz", !/€/.test(md) && !/73/.test(md.replace(/\d{4}-\d{2}-\d{2}/g, "")));
  /* Antwort einfügen */
  await p.fill("#antwort", "Seite für ⟦KUNDE-1⟧ fertig, Kontakt ⟦KUNDE-2⟧, ⟦NAME-77⟧ unklar.");
  await p.click("#aufdecken");
  const aufg = await p.textContent("[data-aufgedeckt]");
  ok("ANTWORT: Klartext auf dem Schirm, unbekannter Platzhalter genannt", aufg.includes("Seite für Boutique Beispiel fertig") && aufg.includes("Erika Muster") && (await p.getAttribute("[data-unbekannt]", "data-unbekannt")) === "⟦NAME-77⟧");
  /* Einlesen derselben MD */
  await p.setInputFiles("#md-einlesen", { name: "b.md", mimeType: "text/markdown", buffer: Buffer.from(md) });
  await p.waitForFunction(() => /schon da|Eingelesen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
  ok("EINLESEN: dieselbe Fassung wird als gleich erkannt", (await p.textContent("[data-meldung]")).includes("ist schon da und gleich"), await p.textContent("[data-meldung]"));
  await p.setInputFiles("#md-einlesen", { name: "x.md", mimeType: "text/markdown", buffer: Buffer.from("---\nart: rechnung\nformat: 1\n---\n") });
  await p.waitForFunction(() => /Nicht eingelesen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
  ok("EINLESEN: Fremdes wird mit Grund abgelehnt", (await p.textContent("[data-meldung]")).includes("Nicht eingelesen"));

  /* ── Unterschriebene Fassung: nur lesen ── */
  await p.click('[data-fassung="1"] button');
  const ro = await p.evaluate(() => {
    /* Die Sterne der Mitarbeiter hängen am Vorgang, nicht an der Fassung — sie bleiben nach der Unterschrift erfassbar (Abnahme) */
    const e = [...document.querySelectorAll("#inhalt input:not([type=file]), #inhalt textarea, [data-bereich] button")].filter((x) => !x.closest("[data-sterne]"));
    return { alle: e.length, offen: e.filter((x) => !x.disabled).length, banner: !!document.querySelector("[data-nur-lesen]") };
  });
  ok("NUR LESEN: unterschriebene Fassung ist nicht editierbar", ro.banner && ro.alle > 10 && ro.offen === 0, ro);
  await p.click("[data-nur-lesen] button");

  /* ── Sprache ── */
  await p.click("#sprache");
  ok("SPRACHE: Englisch — Titel „Workflow-Needs“, Reiter englisch", (await p.title()) === "Workflow-Needs" && (await p.textContent('[data-reiter="bedarf"]')) === "1 Needs");
  ok("SPRACHE: Wahl unter eigenem Schlüssel", await p.evaluate(() => localStorage.getItem("workflowneeds_lang") === "en" && localStorage.getItem("toolpoint_lang") === null));
  await reiter(p, "bedarf");
  const en = await druck(p, "#druck-protokoll");
  ok("SPRACHE: Ausdruck in der gewählten Sprache", en.h1 === "Needs record" && en.text.includes("Client"));
  await p.click("#sprache");

  /* ── Ist-Stunden (intern) und Kalibrierung ── */
  await reiter(p, "fassungen");
  ok("IST: Feld nur an unterschriebenen Fassungen", await p.locator("[data-ist]").count() >= 1 && await p.locator('[data-fassung="3"] ~ [data-ist-zeile="3"]').count() === 0);
  await p.fill('[data-ist="1"]', "31,5".replace(",", ".")); await p.press('[data-ist="1"]', "Tab");
  await reiter(p, "tabellen");
  ok("IST: Tabelle „Eigene Aufträge“ zeigt Schätzung, Ist und Abweichung", (await p.getAttribute('[data-tabelle="eigene-auftraege"]', "data-anzahl")) === "1" && /31,5/.test(await p.textContent('[data-tabelle="eigene-auftraege"]')) && /%/.test(await p.textContent('[data-tabelle="eigene-auftraege"]')));
  const kal = await p.textContent('[data-tabelle="kalibrierung"]');
  ok("BILDSCHIRME: gezählte Zahlen und die Regel stehen da", /Gezählt im Code/.test(kal) && (kal.match(/nicht gezählt/g) || []).length === 1, (kal.match(/nicht gezählt/g) || []).length);
  await reiter(p, "angebot");
  const anI = await druck(p, "#druck-angebot");
  ok("IST: nicht im Angebot", !/31,5/.test(anI.text));

  /* ── Gespeichert über Neuladen ── */
  await p.evaluate(() => window.WNApp.jetztSpeichern());
  await p.reload(); await p.waitForSelector("body[data-bereit]");
  await reiter(p, "umfang");
  ok("SPEICHER: Satz des Vorgangs übersteht Neuladen (IndexedDB)", (await p.inputValue("#satz-vorgang")) === "73");
  await ctx.close();

  /* ── Anhänge am Vorgang und verschlüsselte Sicherung ── */
  {
    const fsm = await import("node:fs");
    const pdf = Buffer.concat([Buffer.from("%PDF-1.4\n% Anhangpruefwort\n"), Buffer.from(Array.from({ length: 3000 }, (_, i) => (i * 13) & 255))]);
    const eml = Buffer.from("From: a@kunde.example\r\nSubject: Bitte\r\n\r\nText\r\n");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    const s = await seite(1100, { acceptDownloads: true });
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]");
    ok("ERINNERUNG: nur das Beispiel → keine Sicherungs-Erinnerung", await s.p.locator("[data-sicherung-erinnerung]").count() === 0);
    await s.p.click("#neuer-vorgang");
    ok("ERINNERUNG: eigener Vorgang, nie gesichert → Erinnerung steht da", (await s.p.getAttribute("[data-sicherung-erinnerung]", "data-sicherung-erinnerung")) === "nie");
    /* § 1b: ein Vorgang OHNE Kundendaten — kein ⟦ auf dem Kundenblatt, eine Schreiblinie statt dessen */
    await reiter(s.p, "angebot");
    const leerA = await druck(s.p, "#druck-angebot");
    await reiter(s.p, "bedarf");
    const leerP = await druck(s.p, "#druck-protokoll");
    ok("KUNDENBLATT: Angebot und Bedarfsprotokoll ohne Kundendaten tragen kein ⟦, sondern eine Schreiblinie", !leerA.text.includes("⟦") && !leerP.text.includes("⟦") && leerA.html.includes("data-schreiblinie") && leerP.html.includes("data-schreiblinie"), [leerA.text.slice(0, 120)]);
    await reiter(s.p, "vorgaenge");
    await s.p.setInputFiles("#anhang-datei", [
      { name: "Anhangpruefwort-Plan.pdf", mimeType: "application/pdf", buffer: pdf },
      { name: "Mail vom Kunden.eml", mimeType: "message/rfc822", buffer: eml }]);
    await s.p.waitForFunction(() => document.querySelectorAll("[data-anhang]").length === 2);
    await s.p.evaluate((b64) => {
      const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i);
      const dt = new DataTransfer(); dt.items.add(new File([a], "image.png", { type: "image/png" }));
      document.getElementById("anhaenge").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
    }, png.toString("base64"));
    await s.p.waitForFunction(() => document.querySelectorAll("[data-anhang]").length === 3);
    const arten = await s.p.$$eval("[data-anhang]", (z) => z.map((x) => x.dataset.art + "|" + x.textContent));
    ok("ANHANG: PDF bleibt PDF, .eml bleibt E-Mail, Screenshot wird Bild", arten[0].startsWith("PDF|") && arten[1].startsWith("E-Mail|") && arten[2].startsWith("Bild|") && /Screenshot-\d{4}-\d{2}-\d{2}-\d{6}\.png/.test(arten[2]), arten);
    ok("ANHANG: Kennungen A-01…A-03 aus dem Zähler", arten.every((a, i) => a.includes("A-0" + (i + 1))), arten);
    ok("ANHANG: Bild hat eine Vorschau", await s.p.locator("[data-anhang] img.anhang-bild").count() === 1);
    await s.p.evaluate(() => window.WNApp.jetztSpeichern());
    await s.p.reload(); await s.p.waitForSelector("body[data-bereit]");
    let zurueck = Buffer.alloc(0), zname = "";
    if (await s.p.locator('[data-anhang-laden="A-01"]').count() === 1) {
      const [dlA] = await Promise.all([s.p.waitForEvent("download"), s.p.click('[data-anhang-laden="A-01"]')]);
      zurueck = fsm.readFileSync(await dlA.path()); zname = dlA.suggestedFilename();
    }
    ok("ANHANG: übersteht Neuladen und kommt Byte für Byte heraus, unter seinem Namen", zurueck.equals(pdf) && zname === "Anhangpruefwort-Plan.pdf", [zurueck.length, zname]);
    await reiter(s.p, "fassungen");
    const [dlM] = await Promise.all([s.p.waitForEvent("download"), s.p.click("#md-speichern")]);
    ok("ANHANG: weder Name noch Inhalt in der Bauauftrags-MD", !fsm.readFileSync(await dlM.path(), "utf8").includes("Anhangpruefwort"));
    await reiter(s.p, "angebot");
    const anA = await druck(s.p, "#druck-angebot");
    ok("ANHANG: nicht im Angebot", !anA.html.includes("Anhangpruefwort") && !anA.html.includes("A-01"));
    const [dlU] = await Promise.all([s.p.waitForEvent("download"), s.p.click("#uebergabe-speichern")]);
    const ueb = JSON.parse(fsm.readFileSync(await dlU.path(), "utf8"));
    const uf = (ueb.auftraege && ueb.auftraege[0] && ueb.auftraege[0].files) || [];
    ok("ÜBERGABE: Auftragsdatei für WorkFloh mit allen Anhängen (Name und Art bleiben)", ueb.wf === "forward" && /^Auftrag_V-\d{4}-\d{4}-F1\.json$/.test(dlU.suggestedFilename()) &&
      uf.length === 3 && uf[0].name === "Anhangpruefwort-Plan.pdf" && Buffer.from(uf[0].data.split(",")[1], "base64").equals(pdf) && uf[1].mime === "message/rfc822" && uf[2].mime === "image/png", [dlU.suggestedFilename(), uf.map((x) => x.name + "|" + x.mime)]);
    /* An BookLedgerPro (D22): kein Sprung in der Probe — der Haken wie in Workflow Calculate fängt die Adresse */
    const gesprungen = [];   // ein echter Sprung nach github.io würde die Seite verlassen — hier abgefangen und gezählt
    await s.p.route("https://lausiklauskn-png.github.io/**", (r) => { gesprungen.push(r.request().url()); r.fulfill({ status: 200, contentType: "text/html", body: "<title>abgefangen</title>" }); });
    await s.p.evaluate(() => { window.__wnSprungAbfangen = true; window.__wnSprung = null; });
    await s.p.click("#an-blp");
    await s.p.waitForTimeout(800);
    ok("ÜBERGABE-BLP: die Seite bleibt in Workflow-Needs (kein Sprung, der Haken fängt die Adresse)", gesprungen.length === 0 && !s.p.url().includes("uebernahme="), gesprungen);
    const blpUrl = await s.p.evaluate(() => window.__wnSprung).catch(() => null);
    const blpNutz = blpUrl && blpUrl.includes("?uebernahme=") ? JSON.parse(Buffer.from(blpUrl.split("?uebernahme=")[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")) : null;
    ok("ÜBERGABE-BLP: „An BookLedgerPro“ baut die Adresse …/BookLedgerPro/?uebernahme= (Vertrag v1, quelle workflow-needs, Positionen netto, kein Stundensatz)", !!blpNutz && blpUrl.startsWith("https://lausiklauskn-png.github.io/BookLedgerPro/?uebernahme=") && blpNutz.v === 1 && blpNutz.quelle === "workflow-needs" && blpNutz.positionen.length > 0 && blpNutz.positionen.every((p) => p.menge === 1 && p.einzelpreisCent > 0) && !/Anhangpruefwort|Stundensatz|⟦/.test(JSON.stringify(blpNutz)), blpUrl ? blpUrl.slice(0, 120) : blpUrl);
    await s.p.unroute("https://lausiklauskn-png.github.io/**");
    /* Sichern */
    await reiter(s.p, "einstellungen");
    await s.p.fill('[data-firma="name"]', "Sicherung Prüf-Firma");
    await s.p.fill("#sicherung-pw", "ein-langes-pw-1"); await s.p.fill("#sicherung-pw2", "anders-langes-pw");
    await s.p.click("#sicherung-machen");
    ok("SICHERUNG: ungleiche Passwörter → kein Download, Meldung", (await s.p.textContent("#sicherung-meldung")).includes("nicht gleich"));
    await s.p.fill("#sicherung-pw2", "ein-langes-pw-1");
    const [dlS] = await Promise.all([s.p.waitForEvent("download", { timeout: 20000 }), s.p.click("#sicherung-machen")]);
    const sich = fsm.readFileSync(await dlS.path(), "utf8");
    ok("SICHERUNG: Datei heißt Workflow-Needs-Sicherung-JJJJ-MM-TT.json", /^Workflow-Needs-Sicherung-\d{4}-\d{2}-\d{2}\.json$/.test(dlS.suggestedFilename()));
    ok("SICHERUNG: kein Klartext in der Datei (Kunde, Anhang, Firma)", !sich.includes("Anhangpruefwort") && !sich.includes("Boutique") && !sich.includes("Prüf-Firma") && !sich.includes("V-20") && JSON.parse(sich).paket.ct.length > 1000);
    ok("SICHERUNG: Passwortfelder sind danach leer", (await s.p.inputValue("#sicherung-pw")) === "" && (await s.p.inputValue("#sicherung-pw2")) === "");
    await reiter(s.p, "vorgaenge");
    ok("ERINNERUNG: nach dem Sichern verschwunden", await s.p.locator("[data-sicherung-erinnerung]").count() === 0);
    await s.ctx.close();
    /* Zurückholen auf einem frischen Gerät */
    const z = await seite(1100, { acceptDownloads: true });
    await z.p.goto(url); await z.p.waitForSelector("body[data-bereit]");
    await reiter(z.p, "einstellungen");
    await z.p.setInputFiles("#sicherung-datei", { name: dlS.suggestedFilename(), mimeType: "application/json", buffer: Buffer.from(sich) });
    await z.p.waitForFunction(() => !document.getElementById("sicherung-zurueck-meldung").hidden);
    await z.p.fill("#sicherung-pw-zurueck", "falsches-pw-123"); await z.p.click("#sicherung-holen");
    await z.p.waitForFunction(() => /passt nicht/.test(document.getElementById("sicherung-zurueck-meldung").textContent), null, { timeout: 20000 }).catch(() => {});
    ok("SICHERUNG: falsches Passwort → eigene Meldung, nichts dazu", (await z.p.textContent("#sicherung-zurueck-meldung")).includes("passt nicht") && await z.p.evaluate(() => window.WNApp.S.vorgaenge.length) === 1);
    await z.p.fill("#sicherung-pw-zurueck", "ein-langes-pw-1"); await z.p.click("#sicherung-holen");
    await z.p.waitForFunction(() => /Vorgänge dazu/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
    const mz = await z.p.textContent("[data-meldung]").catch(() => "");
    ok("SICHERUNG: Zurückholen fügt hinzu, das Beispiel bleibt (1 dazu, 1 schon da)", /1 Vorgänge dazu, 1 schon da/.test(mz) && await z.p.evaluate(() => window.WNApp.S.vorgaenge.length) === 2, mz);
    ok("SICHERUNG: Firmendaten kommen mit, wo noch keine standen", (await z.p.inputValue('[data-firma="name"]')) === "Sicherung Prüf-Firma", await z.p.inputValue('[data-firma="name"]'));
    await reiter(z.p, "vorgaenge");
    const neuId = await z.p.evaluate(() => window.WNApp.S.vorgaenge.filter((v) => !v.beispiel)[0].id);
    await z.p.click(`[data-vorgang="${neuId}"] button`);
    const [dlZ] = await Promise.all([z.p.waitForEvent("download"), z.p.click('[data-anhang-laden="A-01"]')]);
    ok("SICHERUNG: Anhang kommt auf dem frischen Gerät Byte für Byte zurück", fsm.readFileSync(await dlZ.path()).equals(pdf) && dlZ.suggestedFilename() === "Anhangpruefwort-Plan.pdf");
    await z.p.reload(); await z.p.waitForSelector("body[data-bereit]");
    ok("SICHERUNG: Zurückgeholtes übersteht Neuladen (samt Anhängen)", await z.p.evaluate(() => window.WNApp.S.vorgaenge.some((v) => (v.anhaenge || []).length === 3 && v.anhaenge.every((a) => a.blob instanceof Blob))));
    await z.ctx.close();
  }

  /* ── Beispiele gleich in „Vorgänge“ neben „Neuer Vorgang“ (Klaus 2026-10-08) ── */
  {
    const s = await seite(1100);
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]");
    await reiter(s.p, "vorgaenge");
    const lage = await s.p.evaluate(() => { const n = document.getElementById("neuer-vorgang"), w = document.getElementById("vg-beispiel-wahl"), l = document.getElementById("vg-beispiel-laden"), a = document.getElementById("vg-beispiel-alle");
      const sicht = (e) => !!e && e.getClientRects().length > 0 && e.checkVisibility();
      return { alle: [n, w, l, a].every(sicht), gleicheLeiste: !!n && !!w && n.parentElement === w.closest("[data-beispiel-start]").parentElement, optionen: w ? w.options.length : 0, vor: w ? w.value : "", vorListe: !!w && !!(w.compareDocumentPosition(document.querySelector("[data-vorgangsliste]")) & 4) }; });
    ok("VORGÄNGE: Beispiel-Auswahl, „Laden“ und „Alle laden“ stehen sichtbar neben „Neuer Vorgang“, vor der Liste", lage.alle && lage.gleicheLeiste && lage.optionen === 20 && lage.vorListe, lage);
    ok("VORGÄNGE: vorausgewählt ist das erste noch nicht geladene Beispiel (nicht die schon geladene Boutique)", lage.vor === "tomys", lage.vor);
    await s.p.selectOption("#vg-beispiel-wahl", "tomys-gesamt"); await s.p.click("#vg-beispiel-laden");
    await s.p.waitForFunction(() => /Beispiel geladen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    const nach = await s.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv) || {}; return { bid: v.bid, reiter: window.WNApp.S.reiter, anh: (v.anhaenge || []).length, haken: [...document.querySelectorAll("#vg-beispiel-wahl option")].filter((o) => o.textContent.startsWith("✓")).map((o) => o.value) }; });
    ok("VORGÄNGE: „Laden“ legt das Beispiel an, öffnet es und hakt es in der Auswahl ab", nach.bid === "tomys-gesamt" && nach.reiter === "vorgaenge" && nach.anh === 7 && nach.haken.includes("tomys-gesamt"), nach);
    /* 👁 Ansicht der Anhänge (Klaus 2026-10-08) */
    const idVon = (name) => s.p.evaluate((n) => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv); return (v.anhaenge.find((a) => a.name === n) || {}).id; }, name);
    const oeffne = async (name) => { const id = await idVon(name); if (!id || !(await s.p.locator(`[data-anhang-ansehen="${id}"]`).count())) return; /* fehlt der Anhang, melden die Zeilen danach — kein Stolpern */ await s.p.click(`[data-anhang-ansehen="${id}"]`); await s.p.waitForFunction(() => document.getElementById("ansicht").dataset.fertig === "1", null, { timeout: 30000 }).catch(() => {}); };
    const zu = async () => { await s.p.click("[data-ansicht-zu]").catch(() => {}); };
    ok("ANSICHT: jeder Anhang hat einen 👁-Knopf", await s.p.locator("[data-anhang-ansehen]").count() === 7);
    if (await s.p.locator("[data-anhang-ansehen]").count() === 7) { /* ohne die sieben Anhänge meldet die Zeile darüber — die Ansicht-Proben würden nur stolpern */
    await oeffne("Auftragszettel-Papier.jpg");
    await s.p.waitForFunction(() => { const i = document.querySelector("#ansicht [data-ansicht-bild]"); return i && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => {});   // das Bild lädt nach; sonst war die Zeile gelegentlich rot
    const bild = await s.p.evaluate(() => { const d = document.getElementById("ansicht"), i = d.querySelector("[data-ansicht-bild]"); return { offen: d.open, art: d.querySelector(".ansicht-inhalt").dataset.ansichtArt, w: i ? i.naturalWidth : 0, sicht: i ? i.getBoundingClientRect().width : 0 }; });
    ok("ANSICHT: Bild groß im Fenster (breiter als das Vorschaubild in der Liste)", bild.offen && bild.art === "bild" && bild.w === 750 && bild.sicht > 300, bild);
    /* Klaus 2026-10-08: „Ansehen ist ja schon die Vergrößerung … Lupe wegnehmen“ */
    if (await s.p.locator("#ansicht [data-ansicht-bild]").count()) {
      const vorB = await s.p.$eval("#ansicht [data-ansicht-bild]", (i) => i.getBoundingClientRect().width);
      await s.p.click("#ansicht [data-ansicht-bild]");
      const lupe = await s.p.$eval("#ansicht [data-ansicht-bild]", (i) => ({ breite: i.getBoundingClientRect().width, zeiger: getComputedStyle(i).cursor }));
      ok("ANSICHT: keine Lupe — ein Tipp ändert die Größe nicht, kein Lupen-Zeiger", lupe.breite === vorB && !/zoom/.test(lupe.zeiger), { vorB, lupe });
    }
    await zu();
    await oeffne("Ablauf-Motiv-bis-Rechnung.pdf");
    const pdf = await s.p.evaluate(() => { const d = document.getElementById("ansicht"), c = d.querySelectorAll("[data-ansicht-seite]");
      let tinte = 0; if (c[0]) { const g = c[0].getContext("2d").getImageData(0, 0, c[0].width, c[0].height).data; for (let i = 0; i < g.length; i += 4 * 97) if (g[i] < 128) tinte++; }
      return { seiten: c.length, tinte, fehler: !!d.querySelector("[data-ansicht-fehler]"), hin: (d.querySelector("[data-ansicht-laedt]") || {}).textContent }; });
    ok("ANSICHT: PDF komplett gezeichnet — jede Seite als Bild, mit Schrift darauf", pdf.seiten === 1 && pdf.tinte > 50 && !pdf.fehler && /1 Seite/.test(pdf.hin), pdf);
    await zu();
    await oeffne("Anfrage-Tomys-Hub.eml");
    const mail = await s.p.evaluate(() => { const d = document.getElementById("ansicht"); return { kopf: (d.querySelector("[data-ansicht-mail]") || {}).textContent || "", text: (d.querySelector("[data-ansicht-mailtext]") || {}).textContent || "", anh: (d.querySelector("[data-ansicht-mailanhaenge]") || {}).dataset ? d.querySelector("[data-ansicht-mailanhaenge]").dataset.ansichtMailanhaenge : "" }; });
    ok("ANSICHT: E-Mail mit Von, Betreff, Text und ihrem Anhang", /Max Beispiel/.test(mail.kopf) && /Anfrage: ein System/.test(mail.kopf) && /kleiner Betrieb für Digitaldruck/.test(mail.text) && mail.anh === "1", mail);
    await s.p.click('[data-mailanhang-ansehen="0"]');
    await s.p.waitForFunction(() => { const i = document.querySelector("[data-ansicht-unter] img"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    ok("ANSICHT: der Anhang IN der E-Mail lässt sich ebenfalls ansehen (das Foto des Auftragszettels)", await s.p.evaluate(() => { const i = document.querySelector("[data-ansicht-unter] img"); return !!i && i.naturalWidth === 750; }));
    await zu();
    ok("ANSICHT: ✕ schließt das Fenster", !(await s.p.evaluate(() => document.getElementById("ansicht").open)));
    }
    await s.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv); v.anhaenge.push({ id: "A-99", name: "boese.html", typ: "text/html", groesse: 60, datum: "2026-10-08", blob: new Blob(["<script>window.__boese=1</script><b>Hallo</b>"], { type: "text/html" }) }); window.WNApp.zeichne && window.WNApp.zeichne(); });
    await reiter(s.p, "vorgaenge");
    await s.p.click('[data-anhang-ansehen="A-99"]'); await s.p.waitForFunction(() => document.getElementById("ansicht").dataset.fertig === "1", null, { timeout: 5000 }).catch(() => {});
    ok("ANSICHT: eine HTML-Datei erscheint als Text, nichts wird ausgeführt", await s.p.evaluate(() => !window.__boese && /<script>/.test((document.querySelector("[data-ansicht-text]") || {}).textContent || "")));
    await zu();
    await s.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv); v.anhaenge = v.anhaenge.filter((a) => a.id !== "A-99"); });
    await s.p.click("#vg-beispiel-alle");
    await s.p.waitForFunction(() => /Beispiele geladen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
    ok("VORGÄNGE: „Alle laden“ von hier ergänzt den Rest ohne Doppel", await s.p.evaluate(() => window.WNApp.S.vorgaenge.filter((v) => v.beispiel).map((v) => v.bid).sort().join()) === "alis,bookledgerpro,boutique,calculate,dateiorganizer,eigene,familienakte,kimsync,mixarium,mixariumpage,needs,privatebrainpro,proverbund,psb,rezeptbuch,tomys,tomys-gesamt,toolpoint,workflohpage,workflowpdfpro");
    ok("VORGÄNGE: Liste zeigt bei leerem Kunden nie einen Platzhalter", !(await s.p.textContent("[data-vorgangsliste]")).includes("⟦"));
    await s.ctx.close();
  }

  /* ── Stufe 3: Beispiele, Rechtsblätter mit Unterschrift, Sterne ── */
  {
    const fsm = await import("node:fs");
    const s = await seite(1100, { acceptDownloads: true });
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]");
    const anzahl = () => s.p.evaluate(() => window.WNApp.S.vorgaenge.length);
    await reiter(s.p, "einstellungen");
    await s.p.fill('[data-firma="name"]', "Werkstatt Prüf-Firma");
    const opts = await s.p.$$eval("#beispiel-wahl option", (o) => o.map((x) => x.value));
    ok("BEISPIELE: Auswahl mit Boutique, den vier Beispielen, Tomys Hub gesamt und den vier fertigen Apps", opts.join() === "boutique,tomys,psb,alis,eigene,tomys-gesamt,familienakte,bookledgerpro,workflowpdfpro,privatebrainpro,proverbund,rezeptbuch,mixarium,mixariumpage,calculate,kimsync,workflohpage,dateiorganizer,needs,toolpoint", opts);
    await s.p.selectOption("#beispiel-wahl", "tomys"); await s.p.click("#beispiel-laden");
    await s.p.waitForFunction(() => window.WNApp.S.vorgaenge.length === 2, null, { timeout: 5000 }).catch(() => {});
    ok("BEISPIELE: ein Beispiel einzeln laden", await anzahl() === 2 && await s.p.evaluate(() => window.WNApp.S.vorgaenge.some((v) => v.bid === "tomys")));
    await s.p.selectOption("#beispiel-wahl", "tomys"); await s.p.click("#beispiel-laden");
    await s.p.waitForFunction(() => /schon da/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
    ok("BEISPIELE: zweimal laden legt keinen Doppel an", await anzahl() === 2 && /schon da/.test(await s.p.textContent("[data-meldung]")));
    await s.p.click("#beispiel-alle");
    await s.p.waitForFunction(() => /Beispiele geladen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    ok("BEISPIELE: „Alle laden“ ergänzt nur die fehlenden (18 geladen, 2 schon da)", await anzahl() === 20 && /18 Beispiele geladen, 2 waren schon da/.test(await s.p.textContent("[data-meldung]")), await s.p.textContent("[data-meldung]").catch(() => ""));
    await s.p.click("#beispiel-alle");
    await s.p.waitForFunction(() => /0 Beispiele geladen/.test((document.querySelector("[data-meldung]") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
    ok("BEISPIELE: zweites „Alle laden“ ohne Doppel", await anzahl() === 20);
    await s.p.evaluate(() => window.WNApp.jetztSpeichern());
    await s.p.reload(); await s.p.waitForSelector("body[data-bereit]");
    ok("BEISPIELE: alle zwanzig überstehen das Neuladen, jedes einmal", await s.p.evaluate(() => { const b = window.WNApp.S.vorgaenge.map((v) => v.bid).sort().join(); return b; }) === "alis,bookledgerpro,boutique,calculate,dateiorganizer,eigene,familienakte,kimsync,mixarium,mixariumpage,needs,privatebrainpro,proverbund,psb,rezeptbuch,tomys,tomys-gesamt,toolpoint,workflohpage,workflowpdfpro");
    /* Tomys Hub gesamt: die erfundenen Bilder, PDFs und E-Mails hängen als echte Dateien am Vorgang
       und gehen mit der Übergabe an WorkFloh — dort werden sie wieder Dateien am Auftrag. */
    const ga = await s.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.bid === "tomys-gesamt");
      return { id: v.id, n: (v.anhaenge || []).length, mit: (v.anhaenge || []).filter((a) => a.blob instanceof Blob && a.blob.size > 500 && a.blob.type === a.typ).map((a) => a.name + "|" + a.typ) }; });
    ok("GESAMT: sieben Beispiel-Dateien hängen nach dem Neuladen am Vorgang, Byte für Byte mit Typ", ga.n === 7 && ga.mit.length === 7 && ga.mit.some((x) => x === "Anfrage-Tomys-Hub.eml|message/rfc822") && ga.mit.some((x) => /\.pdf\|application\/pdf$/.test(x)) && ga.mit.some((x) => /\.jpg\|image\/jpeg$/.test(x)), ga);
    await s.p.evaluate((id) => { window.WNApp.S.aktiv = id; }, ga.id);
    await reiter(s.p, "vorgaenge");
    ok("GESAMT: Anhänge-Karte zeigt die sieben Dateien", (await s.p.getAttribute("#anhaenge", "data-anhaenge")) === "7");
    await reiter(s.p, "angebot");
    const [dlG] = await Promise.all([s.p.waitForEvent("download"), s.p.click("#uebergabe-speichern")]);
    const ug = JSON.parse(fsm.readFileSync(await dlG.path(), "utf8")), gfiles = ug.auftraege[0].files || [];
    const eml = gfiles.find((x) => x.name === "Anfrage-Tomys-Hub.eml");
    ok("GESAMT: Übergabe trägt alle Dateien mit Typ — 2 E-Mails, 2 PDFs, 3 Bilder, dazu Erklärung und Vereinbarung", gfiles.filter((x) => x.mime === "message/rfc822").length === 2 && gfiles.filter((x) => x.mime === "application/pdf").length === 2 && gfiles.filter((x) => /^image\//.test(x.mime)).length === 3 && gfiles.filter((x) => x.mime === "text/html").length === 2, gfiles.map((x) => x.name + "|" + x.mime));
    ok("GESAMT: die E-Mail kommt in der Übergabe unverändert an (mit ihrem Bild-Anhang)", !!eml && eml.data.startsWith("data:message/rfc822;base64,") && /Auftragszettel-Papier\.jpg/.test(Buffer.from(eml.data.split(",")[1], "base64").toString("utf8")));
    ok("GESAMT: Kunde der Übergabe ist Tomys Hub, kein Satz", ug.auftraege[0].data.nameFirma === "Tomys Hub" && !/Stundensatz/.test(JSON.stringify(ug.auftraege[0].data)));
    await reiter(s.p, "tabellen");
    const ik = await s.p.evaluate(() => [...document.querySelectorAll("[data-ist-kosten]")].map((x) => x.closest("tr").getAttribute("data-ist-vergleich") + "=" + x.getAttribute("data-ist-kosten")));
    const soll = await s.p.evaluate((id) => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === id); return id + "-F4=" + Math.round(248.4 * v.fassungen[3].satzCent); }, ga.id);
    ok("GESAMT: Tabelle zeigt „Ist × Satz“ je Fassung (F4 = 248,4 h × Satz der Fassung)", ik.includes(soll) && ik.filter((x) => x.startsWith(ga.id + "-F")).length === 4, [soll, ik]);
    ok("ERINNERUNG: nur Beispiele → keine Sicherungs-Erinnerung", await s.p.locator("[data-sicherung-erinnerung]").count() === 0);
    /* Erklärung an einem neuen Vorgang */
    await reiter(s.p, "vorgaenge"); await s.p.click("#neuer-vorgang");
    await s.p.fill('[data-kundenfeld="firma"]', "Kundin Prüf-Blatt GmbH");
    await s.p.fill('[data-kundenfeld="mail"]', "kundin@pruefblatt.example");
    await s.p.fill("#weitere-namen", ""); await s.p.locator("#weitere-namen").blur();
    ok("ERKLÄRUNG: Status „offen“ oben im Vorgang, Aktivieren gesperrt", (await s.p.getAttribute("[data-erklaerung-status]", "data-erklaerung-status")) === "offen" && await s.p.isDisabled('[data-recht-aktivieren="erklaerung"]'));
    ok("ERKLÄRUNG: Karte sagt „Entwurf, vor Verwendung prüfen lassen“", (await s.p.evaluate(() => (document.querySelector('[data-recht="erklaerung"] [data-entwurf]') || {}).textContent || "")).includes("vor Verwendung prüfen lassen"));
    for (const key of ["unterschriftBetrieb", "unterschriftKunde"]) {
      const c = s.p.locator(`[data-recht="erklaerung"] [data-unterschrift="${key}"]`);
      const bb = await c.boundingBox();
      await s.p.mouse.move(bb.x + 20, bb.y + bb.height / 2); await s.p.mouse.down();
      for (let i = 1; i <= 8; i++) await s.p.mouse.move(bb.x + 20 + i * 25, bb.y + bb.height / 2 + (i % 2 ? 15 : -15));
      await s.p.mouse.up();
      await s.p.waitForTimeout(80);
    }
    ok("ERKLÄRUNG: beide Unterschriften gezeichnet → Aktivieren frei", await s.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv); return /^data:image\/png/.test(v.erklaerung.unterschriftBetrieb) && /^data:image\/png/.test(v.erklaerung.unterschriftKunde); }) && !(await s.p.isDisabled('[data-recht-aktivieren="erklaerung"]')));
    await s.p.click('[data-recht-aktivieren="erklaerung"]');
    await s.p.waitForSelector("#vorschau[open] [data-blatt=erklaerung]", { timeout: 5000 }).catch(() => {});
    const ev = await s.p.evaluate(() => { const d = document.getElementById("vorschau"); return { offen: d.open, text: (d.querySelector(".blatt") || {}).textContent || "", bilder: d.querySelectorAll(".blatt img[data-unterschrift-bild]").length,
      mail: (d.querySelector("[data-vorschau-mail]") || {}).href || "", entwurf: !!d.querySelector(".vorschau-kopf [data-entwurf]") }; });
    ok("ERKLÄRUNG: Aktivieren öffnet sofort das Blatt für den Kunden (Firma, Kunde, beide Unterschriften)", ev.offen && ev.text.includes("Werkstatt Prüf-Firma") && ev.text.includes("Kundin Prüf-Blatt GmbH") && ev.bilder === 2, [ev.offen, ev.bilder, ev.text.slice(0, 80)]);
    const kopf = await s.p.evaluate(() => { const d = document.getElementById("vorschau"), b = d.querySelector(".blatt"), pa = b.querySelector("[data-parteien]"), sb = b.querySelector("[data-schlussblock]");
      return { an: (pa && pa.querySelector("[data-partei=auftragnehmer]") || {}).textContent || "", ag: (pa && pa.querySelector("[data-partei=auftraggeber]") || {}).textContent || "",
        vorTitel: pa ? !!(pa.compareDocumentPosition(b.querySelector("h2")) & 4) : false,
        unterStrich: b.querySelectorAll("[data-unterschrift-feld] .strich img[data-unterschrift-bild]").length,
        zusammen: sb ? (sb.querySelector("h2") || {}).textContent + "|" + !!sb.querySelector(".unterschriften") + "|" + getComputedStyle(sb).breakInside : "" }; });
    ok("ERKLÄRUNG: im Kopf stehen Auftragnehmer und Auftraggeber mit Namen, vor dem ersten Abschnitt", kopf.an.startsWith("Auftragnehmer") && kopf.an.includes("Werkstatt Prüf-Firma") && kopf.ag.startsWith("Auftraggeber") && kopf.ag.includes("Kundin Prüf-Blatt GmbH") && kopf.vorTitel, kopf);
    ok("ERKLÄRUNG: die Unterschrift sitzt ÜBER der Linie", kopf.unterStrich === 2, kopf.unterStrich);
    ok("ERKLÄRUNG: letzter Abschnitt und Unterschriften bleiben beim Seitenumbruch zusammen", kopf.zusammen === "7. Ihre Rechte|true|avoid", kopf.zusammen);
    ok("ERKLÄRUNG: Entwurf-Hinweis in der Vorschau, nicht auf dem Blatt; nirgends „Analyse“", ev.entwurf && !/prüfen lassen/.test(ev.text) && !/analyse/i.test(ev.text));
    const mt = decodeURIComponent(ev.mail);
    ok("ERKLÄRUNG: „Per E-Mail“ ist ein mailto an die Kundin mit Betreff und Text", ev.mail.startsWith("mailto:kundin%40pruefblatt.example?subject=") && mt.includes("Verschwiegenheits- und Datenschutzerklärung") && mt.includes("7. Ihre Rechte") && !mt.includes("data:image"), ev.mail.slice(0, 80));
    await s.p.keyboard.press("Escape");
    ok("ERKLÄRUNG: danach „aktiviert am …“, Unterschriften eingefroren", (await s.p.getAttribute("[data-erklaerung-status]", "data-erklaerung-status")) === "aktiviert" && await s.p.locator('[data-recht="erklaerung"] [data-recht-aktivieren]').count() === 0 && await s.p.locator('[data-recht="erklaerung"] [data-unterschrift-weg]').count() === 0);
    await reiter(s.p, "bedarf");
    const pr = await druck(s.p, "#druck-protokoll");
    ok("ERKLÄRUNG: das Bedarfsprotokoll nennt sie mit Datum", /Es gilt die Verschwiegenheits- und Datenschutzerklärung vom \d\d\.\d\d\.\d{4}/.test(pr.text));
    /* Offene Frage abhaken (Klaus 2026-11-14) */
    await s.p.fill('[data-neu-eintrag="18"]', "Welche Farben gelten?"); await s.p.click('[data-dazu="18"]');
    await s.p.click("[data-geklaert]");
    await s.p.fill("[data-antwort]", "Blau und Weiß"); await s.p.locator("[data-antwort]").blur();
    ok("GEKLÄRT: Knopf hakt die Frage ab und öffnet das Antwortfeld", (await s.p.getAttribute("[data-geklaert]", "aria-pressed")) === "true" && await s.p.inputValue("[data-antwort]") === "Blau und Weiß");
    const pg = await druck(s.p, "#druck-protokoll");
    ok("GEKLÄRT: das Bedarfsprotokoll zeigt sie als geklärt mit Antwort", /Welche Farben gelten\? — ✓ geklärt \d\d\.\d\d\.\d{4}: Blau und Weiß/.test(pg.text), (pg.text.match(/.*Farben.*/) || [""])[0]);
    /* Sterne */
    await s.p.fill('[data-neu-eintrag="6"]', "Termine online buchen"); await s.p.click('[data-dazu="6"]');
    await s.p.fill("#sterne-bereich", "Empfang"); await s.p.click('[data-stern="4"]');
    ok("STERNE: Bewertung eintragen → Ø in der Tabelle", (await s.p.getAttribute("[data-sterne]", "data-sterne")) === "1" && /★ 4/.test(await s.p.textContent("[data-sterne-zeile]")));
    const sb = await druck(s.p, "#druck-sterne-abnahme");
    ok("STERNE: Sternebogen zum Ankreuzen mit dem Bedarf, ohne Fachbereich-Eintrag", sb.text.includes("Termine online buchen") && sb.text.includes("☐5") && !sb.text.includes("Empfang"));
    /* Satz: nur im Wartungsvertrag */
    await reiter(s.p, "umfang");
    await s.p.fill("#satz-vorgang", "73"); await s.p.press("#satz-vorgang", "Tab");
    await reiter(s.p, "angebot");
    const SATZ = /(^|[^\d.,])73(,00)?\s?€|Stundensatz|€\/h/;
    const wd = await druck(s.p, '[data-recht-druck="wartung"]');
    ok("WARTUNG: der Stundensatz steht im Wartungsvertrag (73,00 €), dazu „Abrechnung nach Zeitaufwand“", /73,00\s€ netto je Stunde/.test(wd.text) && wd.text.includes("Abrechnung nach Zeitaufwand"), wd.text.match(/.{0,30}je Stunde.{0,10}/));
    const vd = await druck(s.p, '[data-recht-druck="vereinbarung"]');
    ok("VEREINBARUNG: kein Stundensatz (gestellt 73 €), Fassung und Ziel genannt", !SATZ.test(vd.text) && /Fassung 1/.test(vd.text) && vd.text.includes("je Baustein"), vd.text.match(/.{0,30}73.{0,30}/g));
    const ad = await druck(s.p, "#druck-angebot");
    ok("ANGEBOT: weiter kein Stundensatz, Freistunden als Satz „inklusive“", !SATZ.test(ad.text) && /Inklusive 4 Stunden Fehlerbehebung/.test(ad.text), ad.text.match(/.{0,30}(73|Inklusive).{0,30}/g));
    await s.p.check('[data-papier="vereinbarung"]'); await s.p.click('[data-recht-aktivieren="vereinbarung"]'); await s.p.keyboard.press("Escape");
    await s.p.check('[data-papier="wartung"]'); await s.p.click('[data-recht-aktivieren="wartung"]'); await s.p.keyboard.press("Escape");
    ok("RECHT: „auf Papier unterschrieben“ aktiviert ohne gezeichnete Unterschrift", (await s.p.getAttribute('[data-recht="vereinbarung"]', "data-recht-status")) === "aktiviert" && (await s.p.getAttribute('[data-recht="wartung"]', "data-recht-status")) === "aktiviert");
    const [dlU] = await Promise.all([s.p.waitForEvent("download"), s.p.click("#uebergabe-speichern")]);
    const ueb = JSON.parse(fsm.readFileSync(await dlU.path(), "utf8"));
    const uf = ueb.auftraege[0].files || [];
    const html = uf.map((x) => Buffer.from(x.data.split(",")[1], "base64").toString("utf8")).join("\n");
    ok("ÜBERGABE: Erklärung und Vereinbarung als HTML-Datei, Wartungsvertrag nicht, kein Satz", uf.length === 2 && uf.every((x) => x.mime === "text/html") && /Verschwiegenheitserklaerung_/.test(uf[0].name) && !/73,00|Stundensatz/.test(html + JSON.stringify(ueb.auftraege[0].data)), uf.map((x) => x.name));
    await s.ctx.close();
  }

  /* ── 360 px ohne Querlaufen ── */
  for (const breite of [360, 380]) {
    const s = await seite(breite);
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]");
    for (const r of ["vorgaenge", "bedarf", "umfang", "angebot", "fassungen", "tabellen", "einstellungen"]) {
      await reiter(s.p, r);
      const q = await s.p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(`BREITE: ${breite} px, Reiter ${r} läuft nicht quer`, q <= 0, q);
    }
    await s.ctx.close();
  }

  /* ── Modul 25 fehlt → nichts geht hinaus ── */
  {
    const s = await seite(1000);
    await s.p.route("**/modules/25_pseudonym.js", (r) => r.fulfill({ status: 404, body: "" }));
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]");
    await reiter(s.p, "fassungen");
    ok("MODUL25: fehlt → Hinweis steht da", await s.p.locator("[data-modul25-fehlt]").count() === 1);
    ok("MODUL25: fehlt → Speichern, Kopieren, Teilen gesperrt", await s.p.isDisabled("#md-speichern") && await s.p.isDisabled("#md-kopieren") && await s.p.isDisabled("#md-teilen"));
    await s.ctx.close();
  }

  /* ── Maske für den freien Text (29.12.2026, Namen erfunden) ── */
  {
    const s = await seite(360);
    await s.p.goto(url); await s.p.waitForSelector("body[data-bereit]"); await s.p.waitForFunction(() => typeof window.WN.maske === "function");
    const bau = () => s.p.evaluate(() => { const v = WN.fassungen.neuerVorgang(1, {}, "2026-12-29"); WN.bedarf.eintragNeu(v, v.fassungen[0].protokoll, 6, "Belege erfassen, klärt Frau Zoraya Quendelin, Lindenweg 5, 24103 Kiel", {}); const r = WN.bauauftrag.erzeuge(v, null, v.fassungen[0], {}, window.SbkimPseudonym); return r.md || r.grund; });
    const md1 = await bau(); ok("MASKE: im Browser geladen, Name und Anschrift im freien Text verdeckt", /Belege erfassen, klärt Frau ⟦/.test(md1) && !/Quendelin|Lindenweg|24103/.test(md1), md1.slice(0, 200));
    await s.ctx.close();
    const o = await seite(360); await o.p.route("**/vendor/maske/maske.mjs", (r) => r.fulfill({ status: 404, body: "" }));
    await o.p.goto(url); await o.p.waitForSelector("body[data-bereit]");
    const knopf = o.p.locator("button", { hasText: /Neuer Vorgang|Vorgang anlegen/ }).first(); if (await knopf.count()) await knopf.click();
    await reiter(o.p, "fassungen"); await o.p.click("#md-kopieren"); await o.p.waitForTimeout(200);
    const satz = (await o.p.textContent("[data-meldung]").catch(() => "")) || "";
    ok("MASKE: fehlt sie, geht nichts hinaus, mit Satz", /Verdecken ist nicht bereit — nichts geht hinaus/.test(satz) && await o.p.locator("[data-md]").count() === 0, satz);
    await o.ctx.close();
  }

  /* ── Offline nach dem ersten Laden ──
     Ein EIGENER Server, der danach ganz abgeschaltet wird. ctx.setOffline genügt
     nicht: es erfasst die Abrufe des Service Workers nicht — so war dieser Fall
     in der Gegenprobe zuerst blind (die App lud trotz Sabotage „offline"). */
  {
    const eigen = await starteServer();
    const s = await seite(1000);
    await s.p.goto(eigen.url); await s.p.waitForSelector("body[data-bereit]");
    await s.p.evaluate(() => navigator.serviceWorker.ready);
    await s.p.reload(); await s.p.waitForSelector("body[data-bereit]");
    await s.p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await s.p.waitForTimeout(500);
    eigen.server.closeAllConnections(); await new Promise((r) => eigen.server.close(r));
    const p2 = await s.ctx.newPage();
    await p2.goto(eigen.url).catch(() => {});
    await p2.waitForSelector("body[data-bereit]", { timeout: 8000 }).catch(() => {});
    ok("OFFLINE: App lädt nach dem ersten Laden ohne Netz", await p2.evaluate(() => !!document.body && !!document.body.dataset.bereit && !!window.WN && !!window.SbkimPseudonym).catch(() => false));
    await s.ctx.close();
  }

  /* ── ERKLÄREN: jeder Chip am Baustein öffnet ein Feld, ✕/✓ an Ort und Stelle, Preis vorher → nachher, Zurück (Klaus 2026-10-08) ── */
  {
    const r = await seite(1300);
    const q = r.p;
    await q.goto(url); await q.waitForSelector("body[data-bereit]");
    await reiter(q, "umfang");
    /* Klaus 2026-10-08: oben steht, in welchem Auftrag man ist */
    {
      const kopf = await q.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv); const el = document.getElementById("app-unter");
        return { text: el.textContent, wer: el.dataset.kopfKunde, firma: v.kunde.firma, titel: v.titel, id: v.id }; });
      ok("KOPF: oben stehen Kunde (oder „ohne Kunde“), Titel, Fassung und Kennung — nie ein Platzhalter",
        kopf.text.startsWith((kopf.firma || "ohne Kunde") + " · Fassung ") && (!kopf.titel || kopf.text.includes(kopf.titel)) && /Fassung \d/.test(kopf.text) && kopf.text.includes(kopf.id) && !kopf.text.includes("⟦"), kopf);
    }
    /* fehlt ein Teil, meldet die Probe es über ihre Zeile, statt 30 s zu warten und zu stolpern */
    const att = async (loc, name) => (await loc.count()) ? loc.first().getAttribute(name) : null;
    const angebot = async () => Number(await att(q.locator("[data-angebot-jetzt]"), "data-angebot-jetzt"));
    ok("ERKLÄREN: Preisleiste nennt das Angebot netto", Number.isFinite(await angebot()) && await angebot() > 0);
    const ersterAn = q.locator(".baustein").first().locator("[data-deckt].on").first();
    const id = await ersterAn.getAttribute("data-deckt"), text = await ersterAn.getAttribute("title");
    const chip = q.locator(".baustein").first().locator(`[data-deckt="${id}"]`);
    await chip.click();
    const feld = q.locator(`[data-erklaer="deckt:${id}"]`);
    ok("ERKLÄREN: Tipp auf eine B-Nummer öffnet ihr Feld mit dem Text des Punkts", await feld.count() === 1 && (await feld.locator("[data-erklaer-text]").textContent()) === text, { id, text });
    ok("ERKLÄREN: kein „null“ als Text in den Baustein-Karten", await q.evaluate(() => { const w = document.createTreeWalker(document.getElementById("inhalt"), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/\bnull\b/.test(n.nodeValue)) return false; return true; }));
    ok("ERKLÄREN: die B-Nummer ist ein echter Knopf und zeigt, dass sie offen ist", (await att(chip, "aria-expanded")) === "true");
    const lage = await att(feld.locator("[data-erklaer-lage]"), "data-erklaer-lage");
    const lageText = (await feld.locator("[data-erklaer-lage]").count()) ? await feld.locator("[data-erklaer-lage]").textContent() : "";
    ok("ERKLÄREN: der Satz sagt, was folgt (an · nicht allein / nur dieser)", (lage === "an-andere" && /nicht allein/.test(lageText)) || (lage === "an-allein" && /Ohne ihn bleibt der Punkt offen/.test(lageText)), { lage, lageText });
    const vorher = await angebot();
    const wirkung = Number(await att(feld.locator("[data-wirkung]"), "data-wirkung"));
    ok("ERKLÄREN: ein Tipp aufs Feld ändert noch nichts", (await q.locator(".baustein").first().locator(`[data-deckt="${id}"].on`).count()) === 1 && await angebot() === vorher);
    if (await feld.locator('[data-erklaer-tun="weg"]').count()) await feld.locator('[data-erklaer-tun="weg"]').click();
    ok("ERKLÄREN: ✕ nimmt die B-Nummer an Ort und Stelle aus dem Baustein", (await q.locator(".baustein").first().locator(`[data-deckt="${id}"].on`).count()) === 0);
    ok("ERKLÄREN: die vorher gerechnete Wirkung stimmt mit dem neuen Preis", await angebot() === vorher + wirkung, { vorher, wirkung, jetzt: await angebot() });
    ok("ERKLÄREN: die Leiste nennt den Preis vor der Änderung", Number(await att(q.locator("[data-preis-vorher]"), "data-preis-vorher")) === vorher);
    ok("ERKLÄREN: ↶ Zurück steht da", (await att(q.locator("[data-umfang-zurueck]"), "data-umfang-zurueck")) === "1");
    if (await q.locator("[data-umfang-zurueck]").count()) await q.click("[data-umfang-zurueck]");
    ok("ERKLÄREN: Zurück stellt die B-Nummer und den Preis wieder her", (await q.locator(".baustein").first().locator(`[data-deckt="${id}"].on`).count()) === 1 && await angebot() === vorher && await q.locator("[data-umfang-zurueck]").count() === 0);
    /* Faktor: Schätzung ändert sich, Zurück nimmt es zurück */
    const preisText = async () => q.textContent("[data-preis]");
    const p0 = await preisText();
    const fk = q.locator(".baustein").first().locator('[data-faktor="server"]');
    await fk.click();
    ok("ERKLÄREN: Faktor-Chip öffnet sein Feld", await q.locator('[data-erklaer="faktor:server"]').count() === 1);
    if (await q.locator('[data-erklaer="faktor:server"] [data-erklaer-tun]').count()) await q.locator('[data-erklaer="faktor:server"] [data-erklaer-tun]').click();
    ok("ERKLÄREN: Faktor setzen ändert die Schätzung", (await preisText()) !== p0);
    if (await q.locator("[data-umfang-zurueck]").count()) await q.click("[data-umfang-zurueck]");
    ok("ERKLÄREN: Zurück nimmt den Faktor zurück", (await preisText()) === p0);
    /* Größe: Tipp erklärt nur */
    const gr = q.locator(".baustein").first().locator("[data-g]:not(.on)").first();
    const g = await gr.getAttribute("data-g");
    await gr.click();
    ok("ERKLÄREN: Größe öffnet ihr Feld, ändert aber nichts", await q.locator(`[data-erklaer="groesse:${g}"]`).count() === 1 && (await preisText()) === p0);
    if (await q.locator("[data-erklaer-lassen]").count()) await q.click("[data-erklaer-lassen]");
    ok("ERKLÄREN: „So lassen“ schließt das Feld", await q.locator("[data-erklaer]").count() === 0);
    /* Kennung K-nn */
    await q.locator(".baustein").first().locator('[data-erklaer-chip^="kennung:"]').click();
    ok("ERKLÄREN: die K-Kennung erklärt den Baustein und bietet Entfernen an", await q.locator('[data-erklaer^="kennung:"] [data-erklaer-tun="entfernen"]').count() === 1);
    /* Unterschrieben: nur erklären */
    await reiter(q, "angebot");
    q.once("dialog", (d) => d.accept());
    await q.click("#unterschreiben");
    await reiter(q, "umfang");
    await q.locator(".baustein").first().locator("[data-deckt]").first().click();
    ok("ERKLÄREN: in einer unterschriebenen Fassung erklärt das Feld, ändert aber nichts",
      await q.locator("[data-erklaer^='deckt:'] [data-erklaer-nurlesen]").count() === 1 && await q.locator("[data-erklaer^='deckt:'] [data-erklaer-tun]").count() === 0);
    /* Klaus 2026-10-08: in der unterschriebenen Fassung „ging die Grenzlinie nicht mehr“ — der Weg zum Ändern steht hier */
    ok("ERKLÄREN: unterschrieben — Grenzlinie gesperrt, aber „Neue Fassung zum Ändern“ steht gleich da",
      await q.$eval("#grenze-wahl", (x) => x.disabled) && await q.locator("#neue-fassung-hier").count() === 1);
    const nrVor = await q.evaluate(() => window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv).fassungen.length);
    if (await q.locator("#neue-fassung-hier").count()) await q.click("#neue-fassung-hier");
    ok("ERKLÄREN: „Neue Fassung zum Ändern“ legt eine offene Fassung an, die Grenzlinie geht wieder",
      await q.evaluate(() => window.WNApp.S.vorgaenge.find((x) => x.id === window.WNApp.S.aktiv).fassungen.length) === nrVor + 1 &&
      !(await q.$eval("#grenze-wahl", (x) => x.disabled)) && await q.locator("[data-nur-lesen]").count() === 0);
    const vorGr = await angebot();
    const grOpts = await q.$$eval("#grenze-wahl option", (o) => o.map((x) => x.value).filter((x) => /^K-/.test(x)));
    await q.selectOption("#grenze-wahl", grOpts[0]);
    ok("ERKLÄREN: Grenzlinie vor den ersten Baustein senkt das feste Angebot, Zurück steht da", await angebot() < vorGr && await q.locator("[data-umfang-zurueck]").count() === 1, { vorGr, jetzt: await angebot() });
    ok("KOPF: auch bei 380 px steht der Auftrag oben", await (async () => { await q.setViewportSize({ width: 380, height: 800 }); return q.evaluate(() => { const r = document.getElementById("app-unter").getBoundingClientRect(); return r.width > 50 && r.height > 5; }); })());
    ok("ERKLÄREN: läuft bei 380 px nicht quer", await (async () => { await q.setViewportSize({ width: 380, height: 800 }); return q.evaluate(() => document.documentElement.scrollWidth - innerWidth); })() <= 0);
    await r.ctx.close();
  }

  /* ── KNOTEN: SBKIM-Knoten mit Netz-Einstellung (2026-10-13) ── */
  for (const breite of [1300, 380, 360, 320]) {
    const r = await seite(breite);
    const ws = []; r.p.on("websocket", (w) => ws.push(w.url()));
    await r.p.goto(url); await r.p.waitForSelector("body[data-bereit]");
    const bereit = await r.p.waitForFunction(() => window.WN_KNOTEN_BEREIT === true, null, { timeout: 30000 }).then(() => true, () => false);
    ok(`KNOTEN ${breite}: die Kette lief durch (Storage, Siegel, Rendezvous geladen)`, bereit && await r.p.evaluate(() => !!(window.SbkimStorage && window.SbkimSiegel && window.SbkimRendezvous && window.SbkimRendezvousUI)));
    const k = await r.p.evaluate(() => {
      const kopf = document.querySelector(".kopf").getBoundingClientRect();
      const teile = [...document.querySelectorAll(".kopf *")].filter((e) => e.getClientRects().length && e.checkVisibility());
      return { quer: document.documentElement.scrollWidth - innerWidth, rechts: Math.max(...teile.map((e) => e.getBoundingClientRect().right)) - innerWidth,
        kopfH: kopf.height, lampen: ["lamp-alive", "lamp-traffic", "lamp-fremd"].every((id) => { const e = document.getElementById(id); return e && e.getBoundingClientRect().width > 0; }),
        reiterTop: document.getElementById("reiter").getBoundingClientRect().top };
    });
    ok(`KNOTEN ${breite}: die Kopfleiste läuft nicht über (nichts ragt rechts hinaus)`, k.quer <= 0 && k.rechts <= 0, k);
    ok(`KNOTEN ${breite}: drei Lampen sichtbar`, k.lampen, k);
    if (breite === 1300) {
      const b = await r.p.evaluate(() => { const e = document.getElementById("sbkim-siegel-badge"); if (!e) return null; const x = e.getBoundingClientRect(); return [x.width, x.height, !!e.closest("#siegel-platz")]; });
      ok("KNOTEN 1300: Siegel-Abzeichen steht in der Kopfleiste (28×28)", b && b[0] === 28 && b[1] === 28 && b[2], b);
    } else {
      await r.p.click("#lampen");
      const m = await r.p.evaluate(() => { const e = document.getElementById("netz-mehr").getBoundingClientRect(); return { sichtbar: e.width > 0 && e.height > 0, links: e.left, rechts: e.right - innerWidth }; });
      ok(`KNOTEN ${breite}: ein Tipp auf die Lampen klappt Siegel und Netz auf, ohne über den Rand`, m.sichtbar && m.links >= 0 && m.rechts <= 0, m);
    }
    const mk = r.p.locator("[data-sbkim-mycel-platz] button").first();
    ok(`KNOTEN ${breite}: Mycel-Knopf steht im Mycel-Platz`, await mk.count() === 1);
    if (await mk.count()) await mk.click();
    const box = await r.p.waitForSelector("[data-sbkim-netz-box]", { timeout: 5000 }).then(() => true, () => false);
    ok(`KNOTEN ${breite}: die Mycel-Blase trägt die Box „Netz“`, box);
    ok(`KNOTEN ${breite}: Gerätename-Feld hängt im Verbinden-Panel`, await r.p.locator("#sbkim-rdv-panel [data-sbkim-geraetename]").count() === 1);
    await r.p.waitForTimeout(1500);   // eine Verbindung meldet der Browser erst einen Moment später; ohne Warten blieb die Gegenprobe je nach Rechner blind (29.12.2026)
    ok(`KNOTEN ${breite}: Laden und Öffnen der Blase bauen keine Verbindung auf (kein WebSocket)`, ws.length === 0, ws);
    if (breite === 1300) {
      await r.p.keyboard.press("Escape");
      await r.p.emulateMedia({ media: "print" });
      const druckSicht = await r.p.evaluate(() => ["netzleiste", "lampen", "sbkim-siegel-badge"].map((id) => { const e = document.getElementById(id); return e ? e.checkVisibility() : false; })
        .concat([...document.querySelectorAll("[data-sbkim-mycel-platz] *, [data-sbkim-netz-box], #sbkim-rdv-panel")].map((e) => e.checkVisibility())));
      ok("KNOTEN: beim Drucken ist keine Lampe, kein Siegel, keine Mycel-Blase zu sehen", druckSicht.every((x) => x === false), druckSicht);
      await r.p.emulateMedia({ media: "screen" });
    }
    await r.ctx.close();
  }

  /* ── RAHMEN (Klaus 2026-11-13): Geräte, Datenort, nicht gewünscht, vorschlagen/selbst, Budget, Katalog ── */
  {
    const r = await seite(380);
    await r.p.goto(url); await r.p.waitForSelector("body[data-bereit]");
    await reiter(r.p, "bedarf");
    await r.p.click('[data-rahmen="geraete:android"]'); await r.p.click('[data-rahmen="geraete:browser"]'); await r.p.click('[data-rahmen="datenort:ordner"]');
    ok("RAHMEN: Chips für Geräte und Datenort schalten an", await r.p.getAttribute('[data-rahmen="geraete:android"]', "aria-pressed") === "true" && await r.p.getAttribute('[data-rahmen="datenort:ordner"]', "aria-pressed") === "true");
    await r.p.fill("[data-nicht-neu]", "Keine Daten in einer fremden Cloud"); await r.p.click("[data-nicht-dazu]");
    ok("NICHT: Eintrag mit Kennung N-01 in Bereich 15", await r.p.locator('[data-bereich="15"] [data-nicht="N-01"]').count() === 1);
    await r.p.locator('[data-bereich="6"] [data-handeln] [data-handeln-wahl="vorschlagen"]').first().click();
    ok("HANDELN: am Bedarf wählbar", await r.p.locator('[data-bereich="6"] [data-handeln] button.on').count() === 1);
    await r.p.fill("[data-rahmen-budget]", "1"); await r.p.press("[data-rahmen-budget]", "Tab");
    ok("RAHMEN: bei 380 px läuft der Bedarf nicht quer", await r.p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0);
    const blatt = await druck(r.p, "#druck-protokoll");
    ok("KUNDENBLATT: Rahmen mit Geräten und „Nicht gewünscht“, ohne Budget", blatt.text.includes("Android-Handy") && blatt.text.includes("Nicht gewünscht: Keine Daten in einer fremden Cloud") && !/Budget/.test(blatt.text), blatt.text.slice(-400));
    await reiter(r.p, "umfang");
    ok("BUDGET: Schätzung über dem Budget-Rahmen wird im Umfang gemeldet", await r.p.locator("[data-budget-ueber]").count() === 1);
    ok("ABGLEICH: mehrere Geräte ohne Abgleich-Baustein → Hinweis im Umfang", await r.p.locator('[data-rahmen-hinweis="abgleich"]').count() === 1);
    ok("ABGLEICH: Baustein „Abgleich zwischen Geräten“ ist anklickbar", await r.p.locator('[data-katalog="abgleich"]').count() === 1);
    await reiter(r.p, "bedarf");
    await r.p.fill("[data-rahmen-budget-monat]", "50"); await r.p.press("[data-rahmen-budget-monat]", "Tab");
    await r.p.click('[data-rahmen="ki:wahl"]');
    ok("BUDGET2: Rate je Monat und KI-Wahl lassen sich eintragen", await r.p.inputValue("[data-rahmen-budget-monat]") === "50" && await r.p.getAttribute('[data-rahmen="ki:wahl"]', "aria-pressed") === "true");
    await reiter(r.p, "umfang");
    ok("BUDGET2: der Hinweis nennt die Rate × Monate", /50 € × 24/.test(await r.p.textContent("[data-budget-ueber]")), await r.p.textContent("[data-budget-ueber]"));
    ok("KATALOG: neue Bausteine sind anklickbar", await r.p.locator('[data-katalog="plattform"]').count() === 1 && await r.p.locator('[data-katalog="postfach"]').count() === 1);
    await r.ctx.close();
  }

  /* ── Beispiele an- und ausschalten (Klaus 2026-11-14) ── */
  {
    const r = await seite(1000);
    r.p.on("dialog", (d) => d.accept());
    await r.p.goto(url); await r.p.waitForSelector("body[data-bereit]");
    await reiter(r.p, "vorgaenge"); await r.p.click("#neuer-vorgang");
    await r.p.fill('[data-kundenfeld="firma"]', "Eigene Firma Ausschalt-Probe"); await r.p.locator('[data-kundenfeld="firma"]').blur();
    await reiter(r.p, "vorgaenge");
    await r.p.selectOption("#vg-beispiel-wahl", "kimsync"); await r.p.click("#vg-beispiel-laden");
    await r.p.waitForFunction(() => window.WNApp.S.vorgaenge.some((v) => v.bid === "kimsync"));
    await reiter(r.p, "vorgaenge");
    await r.p.selectOption("#vg-beispiel-wahl", "familienakte"); await r.p.click("#vg-beispiel-laden");
    await r.p.waitForFunction(() => window.WNApp.S.vorgaenge.some((v) => v.bid === "familienakte"));
    const fa = await r.p.evaluate(() => { const v = window.WNApp.S.vorgaenge.find((x) => x.bid === "familienakte"), f = v.fassungen[v.fassungen.length - 1];
      return { geraete: (f.protokoll.rahmen || {}).geraete || [], nicht: (f.protokoll.nicht || []).map((n) => n.id) }; });
    ok("AUSSCHALTEN: geladenes App-Beispiel trägt den Rahmen (Geräte, Nicht gewünscht)", fa.geraete.includes("windows") && fa.nicht.length === 3 && /^N-\d+$/.test(fa.nicht[0]), fa);
    await reiter(r.p, "vorgaenge");
    await r.p.selectOption("#vg-beispiel-wahl", "kimsync"); await r.p.click("#vg-beispiel-weg");
    const nach1 = await r.p.evaluate(() => window.WNApp.S.vorgaenge.map((v) => v.bid || "eigen").sort().join());
    ok("AUSSCHALTEN: „Entfernen“ nimmt nur das gewählte Beispiel weg", !nach1.includes("kimsync") && nach1.includes("familienakte") && nach1.includes("eigen"), nach1);
    await reiter(r.p, "vorgaenge"); await r.p.click("#vg-beispiel-alle-weg");
    const nach2 = await r.p.evaluate(() => window.WNApp.S.vorgaenge.map((v) => v.bid || v.kunde.firma));
    ok("AUSSCHALTEN: „Alle Beispiele entfernen“ lässt den eigenen Vorgang stehen", nach2.length === 1 && nach2[0] === "Eigene Firma Ausschalt-Probe", nach2);
    await r.p.reload(); await r.p.waitForSelector("body[data-bereit]");
    const nach3 = await r.p.evaluate(() => window.WNApp.S.vorgaenge.map((v) => v.bid || v.kunde.firma));
    ok("AUSSCHALTEN: auch nach dem Neuladen sind die Beispiele weg, der eigene Vorgang bleibt", nach3.length === 1 && nach3[0] === "Eigene Firma Ausschalt-Probe", nach3);
    await reiter(r.p, "vorgaenge");
    await r.p.selectOption("#vg-beispiel-wahl", "kimsync"); await r.p.click("#vg-beispiel-laden");
    await r.p.waitForFunction(() => window.WNApp.S.vorgaenge.some((v) => v.bid === "kimsync"));
    ok("AUSSCHALTEN: wieder „Laden“ legt das Beispiel frisch an", true);
    await r.ctx.close();
  }

  /* ── Impressum und Datenschutz ── */
  {
    const r = await seite(380);
    await r.p.goto(url); await r.p.waitForSelector("body[data-bereit]");
    ok("RECHT: Impressum und Datenschutz sind von der App aus verlinkt", await r.p.locator('a[href="impressum.html"]').count() >= 1 && await r.p.locator('a[href="datenschutz.html"]').count() >= 1);
    for (const [seiteName, muss] of [["impressum.html", ["Angaben gemäß § 5 DDG", "Klaus Nitzsche", "info@family-projekt.de"]], ["datenschutz.html", ["GitHub", "WorkflowNeeds1", "keine Verschlüsselung"]]]) {
      await r.p.goto(url + seiteName);
      const txt = await r.p.textContent("body");
      ok(`RECHT: ${seiteName} trägt ${muss.join(", ")}`, muss.every((m) => txt.includes(m)), muss.filter((m) => !txt.includes(m)));
      ok(`RECHT: ${seiteName} läuft bei 380 px nicht quer und führt zur App zurück`, await r.p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0 && await r.p.locator('a[href="index.html"]').count() >= 1);
    }
    await r.ctx.close();
  }

  { const o = await seite(1200); await o.p.goto(url); await o.p.waitForFunction(() => window.WN_KETTE);
    const fehlt = () => o.p.evaluate(async () => { const l = window.WN_KETTE.concat(["modules/noble-secp256k1.js"]), da = await Promise.all(l.map((d) => caches.match(d))); return l.filter((_, i) => !da[i]); });
    let f = ["?"]; for (let i = 0; i < 40 && f.length; i++) { await o.p.waitForTimeout(250); f = await fehlt(); }
    ok("OFFLINE: nach dem ersten Besuch liegen alle Netz-Module im Vorrat", f.length === 0, f); await o.ctx.close(); }
  ok("FEHLER: keine Skriptfehler auf der Seite", fehler.length === 0, fehler);
} catch (e) {
  rot++; console.log("ROT  Probe gestolpert: " + (e && e.message ? e.message.split("\n")[0] : e) + " @ " + ((e && e.stack || "").match(/browser\.mjs:\d+/) || [""])[0]);
} finally {
  await browser.close(); server.close();
}
console.log(`browser: ${gruen} grün · ${rot} ROT`);
process.exit(rot ? 1 : 0);
