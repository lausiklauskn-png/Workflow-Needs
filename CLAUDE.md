**🔬 Regel: Forschung nur in Kimhub (Klaus 2026-10-31: „einheitlich alles in Kimhub … in den einzelnen Repos soll keine Forschungseinträge sein“):** jeder Forschungseintrag (Sitzungs-Befunde, Messungen, Stunden-Auswertungen, Forschungsnotizen) kommt nach **Kimhub `forschung/messungen/`**; in diesem Repo werden keine Forschungseinträge geführt und keine Forschungsdateien angelegt. Öffentliche Forschungs**aufgaben** stehen in Sage-Protokol.

# Workflow Bedarfsanalyse (Workflow-Needs) — Sitzungs-Anker

Eine installierbare PWA mit drei getrennten Stufen und Fassungen
(Brief `BRIEF_bedarfsprotokoll.md`, Sitzung „Fahrplan / Marktanalyse", 2026-10-07):

| Stufe | Inhalt | Ausdruck |
|---|---|---|
| **1 · Bedarf** | Klaus' 18 Bereiche, lösungsneutral, **ohne Preis** | „Bedarfsprotokoll" für den Kunden (nur Freigegebenes) · „Bedarfsanalyse" für Klaus (alles) |
| **2 · Umfang** | Bausteine anklicken, Stunden, Preis, Kosten-Nutzen mit Grenzlinie | intern (in der „Bedarfsanalyse") |
| **3 · Angebot** | Positionen, Preis, zwei Unterschriften, **ohne** interne Sätze | an den Kunden |

Dazu **Fassungen** (F1, F2 …, Vergleich, Nachtrag zum Unterschreiben) und der
**Bauauftrag (MD)** für die nächste Sitzung — immer mit Platzhaltern statt Kundendaten.

Adresse: https://lausiklauskn-png.github.io/Workflow-Needs/ · kein Build-Schritt, offline.

**Drei Namen, drei Aufgaben (Klaus 2026-10-07):** *Bedarfsanalyse* = Werkzeug und
Dokument für Klaus · *Bedarfsprotokoll* = Dokument für den Kunden · *Workflow-Needs*
= Name für die Werbung und auf Englisch. Ein Kundenblatt trägt nie das Wort „Analyse".

## Wenn eine Bauauftrags-MD im Chat steht (Brief § 7d, wörtlich)

Steht eine `bauauftrag`-MD im Chat, liest die Sitzung zuerst „Zu tun", baut **nur** die Zeilen
NEU BAUEN / ANPASSEN / ENTFERNEN, fasst UNVERÄNDERT nicht an und nennt NOCH NICHT GESCHÄTZT als
offene Frage. **Platzhalter `⟦…⟧` übernimmt sie unverändert** in Code, Texte und Antwort — sie
fragt nicht nach dem Klartext und erfindet keinen; die App setzt ihn beim Einfügen wieder ein.

Der Kopf sagt, was drinsteht: `stunden: ja|nein`, `euro: ja|nein` (fehlt ein Betrag, heißt
das „weggelassen", nicht „null"), `verdeckt: ja|nein`. Der Stundensatz steht nie darin.

## Aufbau (klassische Skripte, im Browser `window.WN`, in Node `globalThis.WN`)

| Datei | Aufgabe |
|---|---|
| `modules/25_pseudonym.js` | **Sage-Modul 25, byte-1:1** (Sage `df54f0c`), SHA in `tests/kern.mjs` (`MODUL25_SHA`). **Nie hier abwandeln** — in Sage ändern, neu kopieren, Pin nachziehen, Cache erhöhen |
| `assets/kern/geld.js` | Cent-Rechnung nach BookLedgerPro `money.js` (gelesen, nicht importiert) |
| `assets/kern/bedarf.js` | die 18 Bereiche, Kennungen `B-nn`/`O-nn`, Klaus' Definition wörtlich |
| `assets/kern/rechnen.js` | Schätzung, Satz-Ebenen, USt, Kosten-Nutzen, Grenzlinie, Phasen, Positionen |
| `assets/kern/fassungen.js` | Vorgang, Fassung, Unterschreiben (friert Satz + USt ein), Vergleich, Kundenfeld-Platzhalter |
| `assets/kern/aussen.js` | **Whitelist** für Bedarfsprotokoll, Angebot, Nachtrag, Rechtsblätter (Erklärung, Vereinbarung, Wartung) und Sternebogen (Muster: BookLedgerPro `externesAngebot`) |
| `assets/kern/bauauftrag.js` | MD erzeugen (Maske + Modul 25 + letzte Sicherung), einlesen, Platzhalter aufdecken |
| `vendor/maske/` · `assets/maske-laden.mjs` | **die Maske der Familienakte** (`lib/maske.ts` @ `1cb5726`), nur Typen entfernt, Pin `HERKUNFT.json`, nur über `tools/maske-nachziehen.mjs`. **Nie hier abwandeln**, Lücken an die Quelle melden |
| `assets/kern/sicherung.js` | verschlüsselte Sicherung: verschließen, öffnen, zusammenführen (fügt hinzu, überschreibt nie), Anhänge ⟷ base64, Erinnerung |
| `assets/kern/mail.js` | .eml lesen für die 👁 Ansicht: Kopf (RFC 2047), multipart, base64/QP, Anhänge Byte für Byte; HTML nur als Text |
| `vendor/pdfjs/` | **byte-1:1 aus dem Auslieferungsprüfer** (PDF.js 3.11.174, `PDFJS_SHA` in `tests/kern.mjs`), nur für die Ansicht, `isEvalSupported: false`, nicht im Vorrat |
| `assets/kern/uebergabe.js` | 📤 Auftragsdatei für Mein WorkFloh / Tomys Hub — **nur aus `aussen.angebotExtern`** |
| `assets/schluesseltresor.js` | **byte-1:1 aus dem Sende-Prüfer** (`74af186`, aus kim-hub-company `1a4528d`), `TRESOR_SHA` in `tests/kern.mjs`. Nie hier abwandeln |
| `impressum.html` · `datenschutz.html` | wie im Auslieferungsprüfer, echte Angaben nach § 5 DDG — nie durch Platzhalter ersetzen |
| `werbung.html` | Werbeseite mit `icons/werbung-1200.jpg` (nicht im Vorrat) · `docs/MARKTPLATZ_EINTRAG.md` |
| `assets/daten/*.js` | Baustein-Katalog, Faktoren, Markt, Kalibrierung, Beispiel „Boutique“ (Testfall) und Register; seit Stufe 3 `beispiel-tomys/-psb/-alis/-eigene.js` |
| `assets/app.js` · `app.css` · `texte.js` | Oberfläche, Glas-Knöpfe, englische Texte |
| `assets/installieren.js` | byte-1:1 aus Sage (`INSTALLIEREN_SHA`) |
| `modules/01…23, 05b, 16b, noble-secp256k1` | **SBKIM-Module byte-1:1 aus Sage** (`49fb020`), SHA-gepinnt in `tests/kern.mjs` (`KNOTEN_PINS`). Nie hier abwandeln — nicht im Installations-Vorrat |
| `assets/sbkim-init.js` | Klebstoff des Knotens (Kette, Lampen, Gerätename) nach dem Sende-Prüfer; im Vorrat |
| `assets/siegel-inhalt.js` | Identität für das Siegel (`window.SBKIM_SIEGEL_WIZ`) — wird nie verteilt |

**Speicher (nie ändern):** IndexedDB `WorkflowNeeds1` / Store `vorgaenge` (Vorgänge samt
Zuordnung Platzhalter ⟷ Klartext) · localStorage `workflowneeds_einstellungen`,
`workflowneeds_tabellen`, `workflowneeds_thema`, `workflowneeds_lang`, `workflowneeds_aktiv`,
`workflowneeds_reiter`, `workflowneeds_beispiel_v1`, `workflowneeds_sicherung_zuletzt` (seit Stufe 2;
sessionStorage `workflowneeds_sicherung_spaeter`). Nicht `toolpoint_lang` — github.io ist geteilt.
Am Vorgang neu, ohne neue DB-Fassung: `v.anhaenge = [{id: "A-nn", name, typ, groesse, datum, blob}]`
(der Blob liegt direkt in IndexedDB — `ablage(v)` in `app.js` klont alles als JSON und hängt die Blobs
wieder an), `v.ist = {"<Fassung>": Stunden}`, `v.beispiel` (nur Beispiele), seit Stufe 3 `v.bid` (Kennung des Beispiels),
`v.erklaerung` / `v.vereinbarung` / `v.wartung = {unterschriftBetrieb, unterschriftKunde (PNG data-URL), papier, fassung, aktiviert, stand}`,
`v.sterne = [{id: "S-nn", zeitpunkt: "bedarf"|"abnahme", kennung: "B-nn", bereich, kuerzel, sterne, datum}]`; an der Fassung
`umfang.gewaehrleistungH` (Freistunden, fehlt = 0); in den Einstellungen `wartung = {freistunden, wochen, pauschaleCent}`.

## Was hier leicht kaputtgeht

- **Stundensatz verlässt das Haus nie** — mit GENAU EINER Ausnahme: das Blatt **Wartungsvertrag**
  (Klaus 2026-10-07, ausdrückliches Ja: „Stundensatz im Wartungsvertrag“). Erklärung, Vereinbarung,
  Angebot, Nachtrag, Bedarfsprotokoll, Übergabe und MD bleiben ohne Satz; die Proben messen beide Richtungen,
  und die Übergabe nimmt den Wartungsvertrag nie mit. Angebot und Nachtrag werden aus `assets/kern/aussen.js`
  gebaut und gezeichnet — nie aus der Ansicht. Ein neues Feld am Vorgang erscheint dort erst,
  wenn es ausdrücklich in die Whitelist kommt. Die Probe stellt den Satz auf 73 € und sucht ihn.
- **Satz-Ebenen:** Baustein → Fassung → Vorgabe. Ein neuer Vorgang **kopiert** die Vorgabe
  (80 €, Klaus 2026-10-07). Unterschreiben friert Satz **und** USt ein (`f.ust` gesetzt);
  eine offene Fassung folgt der USt-Einstellung.
- **Kennungen** kommen aus `vorgang.zaehler` und werden nie neu vergeben. Lücken (B-05 intern)
  bleiben im Kundenausdruck stehen — benannte Entscheidung, Klaus kann sie überstimmen.
- **Kein Platzhalter auf einem Kundenblatt** (Stufe 3 § 1b, Befund Klaus' Tablet): `kundeExtern` gibt für ein
  leeres Feld `""`, das Blatt zeichnet eine Schreiblinie (`data-schreiblinie`). ⚠ Tafel-Evolution: bis Stufe 2
  stand dort der Platzhalter.
- **Kundenfelder haben feste Platzhalter** `⟦KUNDE-1⟧` (Firma) … `⟦KUNDE-6⟧` (Kundennummer) — in der MD,
  auch solange sie leer sind. Die Zuordnung wächst am Vorgang (`v.zuordnung`) und wird nach
  jedem Export gespeichert — so bleibt ein Name über alle Fassungen gleich.
- **App-Zahlen werden nicht verdeckt:** verdeckt wird nur Inhalt (Freitext, Kundenfelder,
  „Weitere Namen und Begriffe"); Stunden, Euro, Kennungen, Datum setzt die App danach ein.
  Die letzte Sicherung sucht deshalb nur Klartext aus der Zuordnung sowie SCHLUESSEL, MAIL,
  IBAN, TELEFON, RECHNUNG — nicht BETRAG und DATUM (die erzeugt die App selbst). Die
  Angebotsnummer steht deshalb NICHT in der MD (Modul 25 hält `AN-2026-0007` für eine Beleg-Nummer).
- **Die Kunden-Mail als Kundenfeld:** Modul 25 erkennt sie zuerst als MAIL → `⟦MAIL-n⟧` statt
  `⟦KUNDE-4⟧`. Beides verdeckt, beides stabil.
- **Cache-Bump:** wer eine Datei aus `CORE` (`sw.js`) ändert, erhöht `CACHE_VERSION` und ruft
  `node tools/cache-stand.mjs` — sonst wird `tests/kern.mjs` rot. `?v=` in `index.html` und
  `CORE` müssen gleich sein (gemessen).
- **Englische Texte:** jeder `t("…")` in `app.js` braucht einen Eintrag in `assets/texte.js`
  (gemessen). Die Bauauftrags-MD bleibt Deutsch.
- **Icons und Bild sind gebaut** aus Klaus' Vorlagen (2026-10-07) in `icons/quelle/`:
  das schlichte Prisma → App-Icon, Favicon (enger geschnitten), maskierbar; das Prisma mit
  Splittern → `assets/bild-prisma.webp` (oben in „Vorgänge") und `icons/werbung-1200.jpg`
  für die Werbung. `python3 tools/icons-bauen.py` (Pillow), danach Cache erhöhen.
- **Offline-Probe:** `ctx.setOffline` erfasst die Abrufe des Service Workers NICHT — damit war
  der Fall „Worker legt nichts in den Vorrat" blind. Die Probe schaltet deshalb einen eigenen
  Server ganz ab und öffnet eine frische Seite.

## Stufe 2 (2026-10-07, zweite Sitzung)

Brief: „Workflow-Needs Stufe 2" (im Chat). Dazu Klaus im Chat: *„Workflow Needs soll mit Workflow
zusammenarbeiten … Tomys Workflow nimmt den Auftrag an … bis zur Buchhaltung"* · *„die Dateianhänge,
die in das Angebot mit einfließen … PDF als PDF, EML als E-Mail … Screenshots als Datei oder Bild"*.

- **🔐 Sicherung** (Einstellungen): Passwort ≥ 8 Zeichen zweimal → Datei
  `Workflow-Needs-Sicherung-JJJJ-MM-TT.json` = `{art: "workflowneeds-sicherung-verschluesselt", fassung: 1,
  erstellt, paket}` — **kein Klartext** darin. Mit drin: Vorgänge samt Anhängen und Zuordnung,
  Einstellungen (Firma, Satz), Tabellen. Zurückholen fügt hinzu; Einstellungen/Tabellen nur, wo auf dem
  Gerät noch keine stehen. ⚠ **Tafel-Evolution:** geschrieben wird nur noch verschlüsselt; eine alte
  Klartext-Sicherung (`workflowneeds-sicherung`) wird weiter gelesen. Erinnerung in „Vorgänge", sobald
  eigene (nicht Beispiel-)Vorgänge da sind und die letzte Sicherung fehlt oder ≥ 14 Tage alt ist.
  `sicherung.js` des Sende-Prüfers ist **nicht** byte-1:1 übernommen (liest dessen MAILS/Ordner) —
  nur das Schloss; das Muster ist nachgebaut.
- **📎 Anhänge am Vorgang** (Reiter Vorgänge, „intern" gestrichelt): Datei wählen, „Screenshot einfügen"
  (Zwischenablage) oder Strg+V im Abschnitt; höchstens 25 MB je Datei (gewählt). Byte für Byte, Name und
  Art bleiben. Gehen **nicht** in Bauauftrag, Angebot, Bedarfsprotokoll — wohl in Sicherung und Übergabe.
- **📤 Als Auftrag übergeben** (Reiter Angebot): schreibt das Weiterleitungs-Bündel, das Mein WorkFloh
  und Tomys Hub/workfloh mit „📥 Importieren" lesen (`applyForwardBundle`, in beiden byte-gleich).
  Status `angebot` (gibt es in beiden), feste Kennung `wn-<Vorgang>-F<n>` (zweimal einlesen =
  aktualisieren), Datum TT.MM.JJJJ, Anhänge als data-URL. **Gemessen 2026-10-07:** eine so gebaute Datei
  in beiden WorkFlohs über deren eigenes `applyForwardBundle` eingelesen — Auftrag mit Kunde, Positionen,
  Preis, PDF als `application/pdf`, .eml als `message/rfc822`. ⚠ Nicht gemessen: Tomys `?angebotNeu=`-Weg
  (trägt keine Dateien) und die Weitergabe WorkFloh → BookLedgerPro mit einem Workflow-Needs-Auftrag.
  ⚠ Das Angebot selbst geht nicht als PDF mit — „Als PDF speichern" im Druckdialog und dann anhängen.
- **Vorlagen nachgesehen** (10 Bausteine, Hinweis nennt Stand-Commit). Workfloh-PDF-Page und
  Perfect-Skin-Fashion: nicht nachgesehen (steht im Hinweis).
- **Bildschirme gezählt** im Code (`markt.js` `GEZAEHLT`, Regel `bildschirmRegel`): Ordner, die nur
  dieselbe Liste filtern, zählen einzeln (Sende-Prüfer 7, Küchenzettel 7 — sonst je 2). mycel-karte lag
  nicht vor → „nicht gezählt".
- **Ist-Stunden** je unterschriebener Fassung (Reiter Fassungen, 🔒) → Tabellen: „Eigene Aufträge:
  Schätzung und Ist (intern)", Abweichung gegen die Mitte. Nie in Ausdruck, Angebot, MD, Übergabe.
- ⚠ **Offen:** Klaus' Sichttest-Befunde vom Tablet (Brief Punkt 1) lagen dieser Sitzung nicht vor.
  Der Marktplatz-Eintrag ist nur als Text da (`docs/MARKTPLATZ_EINTRAG.md`): kein Schreibzugriff auf PWA-Toolpoint.

**Stufe 3 ist gebaut** (Abschnitt unten). Offen: Klaus' Tablet-Sichttest und seine „minimalen“ Verbesserungen.

## Stufe 3 (2026-10-07, dritte Sitzung)

Brief `docs/BRIEF_2026-10-07_stufe3-beispiele-verschwiegenheit.md`, alle Fragen dort beantwortet.

- **§ 1b · kein ⟦ auf Kundenblättern:** leeres Kundenfeld → leere Schreiblinie. Probe kern und browser.
- **§ 3 · vier Beispiele** (Einstellungen → „Beispiele“: Auswahl, „Laden“, „Alle laden“; kein Doppel über `v.bid`,
  alte Boutique ohne `bid` wird am Titel erkannt; beim ersten Öffnen weiter NUR „Boutique“):
  | bid | Quelle (gelesen 2026-10-07) | Fassungen nach der Geschichte | Ist (h, Untergrenze) |
  |---|---|---|---|
  | `tomys` | Tomys-Hub `0e05091` | F1 Grundverbund bis 07-07 · F2 Netz/Feinschliff bis 09-23 · F3 PDF-Werkzeug + Prüfung bis 10-07 | 22,9 · 76,0 · 103,9 |
  | `psb` | Perfect-Skin-Beauty `aba5429` (privat) | F1 Seite bis 07-18 · F2 Selbstpflege/Recht/SEO bis 08-09 · F3 Netz bis 09-30 | 3,5 · 18,1 · 35,3 |
  | `alis` | Alis-Moderaum `3563d45` | F1 Schaufenster **und** Lager (ein Commit) bis 07-16 · F2 Pflege/KI bis 07-25 · F3 Kasse + BLP bis 07-27 · F4 offen (mehrere Geräte, NOCH NICHT GESCHÄTZT) | 1,5 · 16,0 · 18,9 |
  | `eigene` | Mein-Rezeptbuch `e8fe888`, Sage-Protokol `df54f0c`, family-project `9062508`, PWA-Toolpoint `dad5ae6` | F1 bis 05-15 · F2 bis 07-16 · F3 bis 10-07; eigenes Vorhaben (verdeckt: nein) | 118,4 · 392,5 · 749,8 (vereinigt; je Repo addiert 907,8) |
  Methode der Ist-Stunden wie `markt.js` (Lücke > 90 min, 30 min Vorlauf), nachgeprüft an Datei-Post (3,2 h / 5 — gleich).
  ⚠ Brief-Vorschläge, die die Geschichte nicht trug: Tomys „F2 + Angebot und WorkFloh“ (alles am 07-04) und
  Alis „F1 Schaufenster · F2 + Lager“ (ein Commit) — korrigiert, steht im Kopf der Dateien.
  ⚠ **Befund Schätzung gegen Ist:** bei den drei Kundenbeispielen liegt die Katalog-Schätzung weit ÜBER dem Ist
  (KI-gestützter Bau, Vorlagen), bei „Eigene Apps“ darunter. Die Zahlen sind nicht angepasst — das ist genau,
  was die Tabelle „Eigene Aufträge: Schätzung und Ist“ zeigen soll. Kundendaten erfunden (`.example`, „… Beispiel“).
  Die Sterne in Tomys Hub sind erfunden (Beispiel), keine Bewertung echter Personen.
- **§ 4 · Verschwiegenheits- und Datenschutzerklärung** (Reiter Vorgänge, Status oben): Text in `aussen.js`
  (`erklaerungText`, Textfassung 1): DSGVO Art. 6 Abs. 1 lit. b, 3 Jahre für Geschäftliches, personenbezogene
  Daten ohne Frist, Rechte Art. 15–21. Zwei Unterschriftsfelder (`<canvas>`, Finger/Stift/Maus, PNG) oder „auf
  Papier unterschrieben“. **Aktivieren friert ein** (`v.erklaerung.stand`) und öffnet sofort das Blatt: 🖨 Drucken
  und ✉ Per E-Mail (`mailto:` mit Betreff und Text — die App verschickt nichts; PDF hängt Klaus von Hand an).
  Bedarfsprotokoll: „Es gilt die … vom …“. MD: nur „aktiviert: ja/nein“. Übergabe: erst aktiviert, als HTML-Datei.
- **§ 4e/4f · Vereinbarung zu Zahlung und Nutzungsrechten** (Reiter Angebot): Ziel = Bedarfsprotokoll + Angebot
  Fassung n mit den freigegebenen Kennungen; Zahlung erst nach Abnahme, **je Baustein** (Tabelle Kennung · Leistung ·
  deckt · Netto); Nutzungsrecht einfach, nicht übertragbar, zeitlich unbegrenzt, Änderungen nur durch den
  Auftragnehmer; ohne Zahlung **Bedienungssperre — nur vereinbart**, Daten bleiben, Export bleibt (der Schalter
  kommt später je Kunden-App; Katalog-Baustein `lizenz`, Schätzung, nicht nachgesehen); Aktualisierungen automatisch,
  2 Jahre kostenlos, danach Wartungsvertrag, ohne Vertrag läuft die letzte Fassung weiter. Übergabe: erst aktiviert.
- **Wartungsvertrag**: Freistunden in den ersten m Wochen (eingerechnet: `umfang.gewaehrleistungH`, Vorgabe aus den
  Einstellungen; im Angebot steckt er anteilig in den Preisen, der Kunde sieht nur „Inklusive n Stunden
  Fehlerbehebung“), Jahrespauschale ab dem 3. Jahr, „Abrechnung nach Zeitaufwand“ als eigener Abschnitt, **Stundensatz**
  (eingefroren beim Aktivieren). Geht NIE in die Übergabe.
- **Alle Rechtstexte sind Entwürfe** — Karte und Vorschau sagen „Entwurf, kein Rechtsrat — vor Verwendung prüfen
  lassen“ (nicht auf dem Papier). Verbindlich Deutsch: der Text bleibt auch in der englischen Oberfläche Deutsch.
- **Sterne der Mitarbeiter** (Reiter Bedarf, am Ende): zwei Zeitpunkte (Bedarf · Abnahme), zuerst auf Papier
  (🖨 Sternebogen zum Ankreuzen, `sterneBogenExtern`), dann nachtragen: Kennung, Fachbereich, Kürzel, 1–5. Am Vorgang,
  nicht an der Fassung (bleibt nach der Unterschrift erfassbar). Bedarfsprotokoll: Ø und Anzahl beim Bedarf; MD: Ø
  und Anzahl je Zeitpunkt, nie Kürzel/Fachbereich. Grundlage des Abnahme-Gesprächs, keine Rechen-Automatik.
- ⚠ Nicht gemessen: Unterschrift mit dem Finger am Tablet, echtes Drucken/„Als PDF speichern“, das Mailprogramm am
  Tablet mit langem `mailto`-Text (manche Programme kürzen lange Texte), die Übergabe-HTML in WorkFloh geöffnet.

Gemessen (2026-10-07, Stufe 3): `kern` **224 grün · 0 ROT** · `browser` **113 grün · 0 ROT** · `NUR_ANKER` 83 · 0 tot ·
neue Fälle `S3` (26): erst **24 gefangen · 2 aus falschem Grund** (zwei Proben stürzten beim fehlenden Teil ab statt zu
melden), beide geschärft und einzeln nachgefahren: gefangen. Voller Lauf über alle 83: **82 gefangen · 0 blind ·
1 aus falschem Grund · 0 tote Anker** — der alte Fall „UEB: Platzhalter bleibt im Kundenfeld“ fing nur noch über den
Cache: seit § 1b decken `kundeExtern` und `rein()` einander. Der Fall nimmt jetzt beide weg, einzeln nachgefahren: gefangen.

## Tomys Hub — Gesamtprogramm (2026-10-07, abends)

Klaus: *„einen Beispielvorgang mit den kompletten Angaben … Tommy's Hub komplettes Programm … was es theoretisch
gekostet hätte“* · *„Beispiel Bilder und PDFs mit einfügen … PDFs und EMLs … bei Tomys Workflow reingepackt“* ·
*„Wofür du keine Daten hast, erfinde welche … auch mit einer gefälschten Unterschrift“*.

- `assets/daten/beispiel-tomys-gesamt.js` (bid `tomys-gesamt`): Tomys Hub als Kunde, alle 18 Bereiche, 4 Fassungen
  (F1 WorkFloh + BookLedgerPro bis 07-03 · F2 Internetseite, Gestalter, Brücke, Tresor bis 07-16 · F3 Netz, Feinschliff,
  BLP-Ausbau bis 09-23 · F4 PDF-Werkzeug, Scanner, Prüfung bis 10-07), alles beauftragt (`grenzeManuell: "keine"`),
  Erklärung/Vereinbarung/Wartung mit erfundenen Unterschriften (`assets/daten/beispiel-unterschriften.js`).
  Ohne eigene Firmendaten steht in den eingefrorenen Blättern „Werkstatt Beispiel“.
- **Ist-Stunden VEREINIGT** über Tomys-Hub (alle), BookLedgerPro (alle), Mein-WorkFloh (bis zum Abzweig 2026-07-04),
  Workflow-PDF und Auslieferung-Pruefer (nur Commits an den Dateien, die byte-gleich in Tomys' WorkFloh stecken):
  **108,6 · 154,3 · 199,9 · 248,4 h** (einzeln addiert 300,6). Gleiche Methode wie `markt.js`, Untergrenze, `--all`,
  Autorzeit. ⚠ Nicht gezählt: Sage-Netz-Module.
- **Tabellen → „Eigene Aufträge“** hat zwei neue Spalten (intern): Schätzung netto und **Ist × Satz netto**
  (`istVergleich` → `istKostenCent`). Bei 80 €: F4 Ist 19.872 € gegen Schätzung 30.324–54.458 €, Angebot 42.071 € netto.
- **Sieben erfundene Anhänge** unter `beispiele/tomys-gesamt/`, gebaut mit `python3 tools/beispiel-dateien.py`
  (Pillow + reportlab): 2 E-Mails (eine mit Foto, eine mit CSV), 2 PDFs, 3 Bilder. Registry-Feld `anhaenge`;
  `beispielLaden` holt sie, hängt sie als Blob mit Typ an (`message/rfc822` für .eml), die Übergabe trägt sie an WorkFloh.
  Im Vorrat (≈ 300 KB). Telefonnummern aus dem Berliner Film-Block 030 23125 …
- Das alte Beispiel `tomys` heißt jetzt „Tomys Hub — nur die Hub-App“.
- Gemessen: kern **254 grün · 0 ROT** · browser **122 grün · 0 ROT** · Gegenprobe `GESAMT:` **7 gefangen · 0 blind**.
  ⚠ Nicht gemessen: ob WorkFloh die .eml beim Import auspackt (das macht WorkFlohs eigener Posteingang, hier nur die Übergabe).

**Beispiele gleich in „Vorgänge“** (Klaus 2026-10-08: *„da rein, wo neue Vorgänge steht, gleich am Anfang … nicht erst in
Einstellungen“*): neben „+ Neuer Vorgang“ stehen Auswahl, „Laden“ und „Alle laden“ (`beispielSteuerung(pre)`, EINE Fassung
für beide Orte; Kennungen `vg-beispiel-*` hier, `beispiel-*` in den Einstellungen). Geladene tragen ✓, vorausgewählt ist das
erste noch nicht geladene. Die Vorgangsliste zeigt bei leerem Kunden „ohne Kunde“/„eigenes Vorhaben“ statt `⟦KUNDE-1⟧`.
Anschrift im Gesamtbeispiel einzeilig (das Feld ist einzeilig). Gegenprobe `VORGÄNGE:` 2 gefangen · browser 127 grün.

**👁 Ansicht der Anhänge** (Klaus 2026-10-08: *„mit einem Auge … als Voransicht größer … ob es die richtigen Dokumente
sind … komplett drauf“*): an jedem Anhang „👁 Ansehen“ (und Tipp aufs Vorschaubild) → Fenster `#ansicht`. Bild eingepasst · PDF: alle Seiten mit
pdf.js gezeichnet (Android-Chrome zeigt PDFs nicht im Rahmen) · **keine Lupe** (Klaus 2026-10-08: *„Ansehen ist ja schon die
Vergrößerung … Lupe wegnehmen“* — Tipp-Zoom und Lupen-Zeiger raus, Gegenprobe `ANSICHT:` 5 gefangen, Cache v20) ·
E-Mail: Von/An/Betreff/Datum, Text, Anhänge — die man darin wieder ansehen kann · Text/CSV/HTML/SVG-Quelltext als Text, **nie
ausgeführt**. Sonst „keine Voransicht“ + Speichern. Gemessen: kern 262 · browser 134 grün · Gegenprobe `ANSICHT:` 4 gefangen.
⚠ Am Tablet nicht gemessen (Zeit für große PDFs, Speicher bei vielen Seiten).

**🔎 Erklären an Ort und Stelle** (Klaus 2026-10-08, Bild vom Tablet: *„Die B-Nummern … sind noch nicht als Link … man klickt
an, sieht, ah, okay, B01 bedeutet das … ein X oder so lassen … wie sich der Preis verändert. Und einmal wieder ein Zurück-Button“* ·
*„alle, die aussehen wie ein Link“*): in „2 Umfang“ ist jeder Chip am Baustein ein Knopf — Kennung K-nn, Größe, Faktor
(Offline ×1,15 … Druck / PDF ×1,1 …), deckt B-/O-nn. Ein Tipp öffnet darunter ein Feld (`erklaerFeld`, `[data-erklaer="art:id"]`):
was er bedeutet (Bereich, Text, Priorität, wer ihn sonst abdeckt · Faktor · Katalog-Spanne · Vorlage) und je Möglichkeit
(✕ nicht durch diesen Baustein · ✕ aus allen · ✓ abdecken · Faktor setzen/entfernen · Größe nehmen · Baustein entfernen) die
**Wirkung, vorher gerechnet an einer Kopie der Fassung**: „Angebot netto X → Y (Δ) · Schätzung“. Geändert wird erst auf Tipp.
Über den Bausteinen steht die Preisleiste (`[data-preis-leiste]`: Angebot netto, optional, „vor der letzten Änderung“) und
**↶ Zurück (n)** (`[data-umfang-zurueck]`): bis zu 50 Stände des Umfangs je Vorgang und Fassung, NUR im Speicher (`ZURUECK`).
Auch Menge, Baustein dazu/✕ und die Grenzlinie legen einen Stand ab. In einer unterschriebenen Fassung erklärt das Feld, ändert
nichts (`[data-erklaer-nurlesen]`). ⚠ **Tafel-Evolution, benannt:** bis dahin schaltete ein Tipp auf B-nn/Faktor/Größe sofort um,
und in einer unterschriebenen Fassung waren die Chips gesperrt (Klaus' Tipp tat nichts). Die Abdeckung ändert NICHT die Schätzung,
sondern Priorität/Nutzen und damit die Grenzlinie, also was im Angebot fest oder optional steht — das Feld sagt das.
⚠ Nicht gebaut: Kennungen in der Kosten-Nutzen-Tabelle und in „Bausteine anklicken“ sind weiter nur Anzeige. Am Tablet nicht gemessen.
Gefunden beim Hinsehen, nicht von einer Probe: `karte.append(null)` schrieb „null“ in die Karten — jetzt `anhaengen`, und die
Probe sucht „null“. Gegenprobe `ERKLÄREN:` 7 Fälle: erst **4 gefangen · 3 aus falschem Grund** (Probe wartete 30 s auf Fehlendes),
geschärft: **7 gefangen**. Cache v16, `app.js?v=9`, `app.css?v=8`, `texte.js?v=7`.

**✎ Neue Fassung zum Ändern — gleich im Banner** (Klaus 2026-10-08: *„Grenzlinie automatisch … funktioniert nicht mehr“* —
er stand in einer unterschriebenen Fassung, dort ist sie gesperrt; *„sie sollte als eine neue Fassung gebaut werden können …
beim Duplizieren sollten die Unterschriften wieder gelöscht werden“*): in jeder unterschriebenen aktuellen Fassung steht unter dem
Nur-lesen-Banner Anlass (vorbelegt „Anpassung im Umfang“), von wem (Vorgabe Betrieb) und `#neue-fassung-hier`. Das ist
`F.neueFassung`: Kopie mit `unterschrieben: null`, `ust: null` — offen, sofort änderbar, später im Angebot neu unterschreiben;
die alte bleibt unterschrieben. Rechtsblätter am Vorgang (Erklärung, Vereinbarung, Wartung) bleiben, wie sie sind.
Der Satz im Erklär-Feld hat vier Lagen (`data-erklaer-lage`): an · nicht allein („Auch abgedeckt von“) · nur dieser
(„Ohne ihn bleibt der Punkt offen“) · nicht eingeplant, deckt schon K-nn · offen. „deckt“ heißt jetzt „deckt (hervorgehoben):“.
Gegenprobe `ERKLÄREN:` 9 gefangen. Cache v17, `app.js?v=10`, `texte.js?v=8`.

**Kopfzeile nennt den Auftrag** (Klaus 2026-10-08: *„oben … nicht von welchem Auftrag für welchen Kunden … damit man nicht
jedes Mal zurückgehen muss … Kunde und dann die Fassung“*): `#app-unter` = Kunde (oder „ohne Kunde“/„eigenes Vorhaben“, nie
⟦KUNDE-1⟧) · Fassung n ✍ · Titel · Kennung, Kunde und Fassung vorn (langer Titel wird hinten abgeschnitten, ganzer Text im `title`).
Am Handy (≤ 640 px) war die Zeile ganz ausgeblendet — jetzt klein sichtbar. Nur in der App, nie auf einem Blatt.
Gegenprobe `KOPF:` 2 gefangen. Cache v19, `app.js?v=11`, `app.css?v=9`.

**Voller Gegenprobe-Lauf über `main` nach #6–#9** (2026-10-08, Stand `6319fab`, Wegwerf-Kopien, echter Baum vor/nach gleich):
**95 gefangen · 0 blind · 1 aus falschem Grund · 0 tote Anker** (96 Fälle). Der eine: „GESAMT: Beispiel-Dateien werden nicht
angehängt“ — die Ansicht-Proben klickten auf fehlende Anhänge und stolperten. `oeffne` meldet jetzt, und der Ansicht-Block läuft
nur mit sieben Anhängen; nachgefahren: gefangen. Danach: kern **262** · browser **152** grün · `NUR_ANKER` **103 · 0 tot**.

⚠ **Pages-Bau brach nach #10 ab** (2026-10-08): `git add -A` aus einer Arbeitskopie nahm den Verweis `node_modules → ../…`
mit — `.gitignore` hieß `node_modules/` und sperrt mit Schrägstrich nur ein Verzeichnis, keinen Verweis. Jekyll stieg mit
`No such file or directory … /node_modules` aus, die Seite blieb auf v14. Verweis entfernt, `.gitignore` ohne Schrägstrich,
Wächter `PAGES:` in `tests/kern.mjs`. **Nach jedem Merge den Lauf „pages build and deployment“ ansehen.**

## SBKIM-Knoten mit Netz-Einstellung (2026-10-13)

Workflow-Needs ist ein SBKIM-Knoten mit fester Leiste in der Kopfzeile (Bauart Sende-Prüfer, **kein Modul 17**):
Lampen LEBT · VERKEHR · FREMD, Siegel (`#siegel-platz`, Band „WORKFLOW NEEDS“) und Mycel-Blase
(`[data-sbkim-mycel-platz]`) mit der Box **„Netz“** (`[data-sbkim-netz-box]`, öffentlich oder eigenes Firmennetz).
Bis 1100 px stehen nur die Lampen da; ein Tipp klappt Siegel und Mycel darunter auf (≤ 640 px an der Kopfzeile verankert).

- **Schublade `workflowneeds`** (`window.SBKIM_DB_SUFFIX` im `<head>` vor jedem Skript, Modul-01-DB `sbkim_workflowneeds`).
  **Nie ändern.** Getrennt von der App-Datenbank `WorkflowNeeds1`.
- **Beschreibung** (`assets/siegel-inhalt.js`) beginnt mit „Workflow Bedarfsanalyse (Workflow-Needs)“ und nennt
  Zweck, 18 Bereiche, SBKIM, Mycel, Sage-Protokol, Knoten, WorkFloh — **nie** Kundendaten, Beträge oder den Stundensatz
  (die Probe sucht danach). `allowedOrigins: []`.
- **Beim Laden geht nichts ins Netz** (kein `ensureIdentity`, gemessen: kein WebSocket beim Laden und beim Öffnen der Blase).
- **Der Netz-Code steht nie im Depot**; er kommt über den Beitritts-Link oder von Hand und liegt nur im Browser.
- Gerätename hängt der Klebstoff ins Verbinden-Panel (`data-sbkim-geraetename`), nie eine Panel-Datei.
- Beim Drucken ist die Leiste weg (`body>*:not(#druck)`). Cache v21, `app.css?v=11`, `sbkim-init.js?v=1`.

Gemessen 2026-10-13: `kern` **281 grün · 0 ROT** · `browser` **192 grün · 0 ROT** (Kopfzeile bei 1300/380/360/320 ohne
Überlauf, Höhe unverändert) · Gegenprobe `KNOTEN:` (10 Fälle) **10 gefangen · 0 blind** · `NUR_ANKER` 119 Fälle · 0 tot.
Erster Lauf: 9 gefangen · 1 blind — der Fall „Klappfenster über den Rand“ nahm die falsche Zeile weg (die Lage hängt an
`.netzleiste{position:static}`, nicht an `right:12px`); geschärft, danach gefangen.
⚠ Nicht gemessen: das Tablet, ein echter Beitritt zu einem eigenen Netz (das interne Relais steht noch nicht),
der Andock-Wizard bis zur signierten Spore. Eine `sbkim/spore.json` liegt nicht im Depot.

## 🧾 An BookLedgerPro (Klaus 2026-10-26, D22: „Needs … Angebote für Software … beide über BLP")

Im Reiter Angebot steht neben „📤 Auftragsdatei speichern" der Knopf **„🧾 An BookLedgerPro"** (`#an-blp`): er baut aus der
Whitelist (`WN.aussen.angebotExtern`) die Adresse `…/BookLedgerPro/?uebernahme=<base64url(JSON)>` im **Datenvertrag v1**
(`quelle: "workflow-needs"`, `modus: "angebot"`, jede Hauptposition als 1 × Netto mit USt-Satz, Optionales bleibt draußen,
Text 140, Nummern 32, höchstens 20 Positionen, 20 kB) — dieselbe Bauart wie Workflow Calculate (`WC.uebergabe.blpAdresse`).
BookLedgerPro füllt damit nur sein Angebots-Formular vor; gespeichert wird dort erst auf Klick. Vorher wird der Vorgang
gespeichert (`jetztSpeichern`). Eingebettet in BookLedgerPro fängt dessen Brücke den Sprung über `window.__wnSprungAbfangen`
/ `window.__wnSprung` ab (wie `__wcSprung` bei Calculate) — die Proben nutzen denselben Haken.
Kein Stundensatz, keine Stunden, kein Platzhalter in der Nutzlast (gemessen). `uebergabe.js?v=3`, `app.js?v=14`, `texte.js?v=10`,
Cache v38. Proben: `kern` **292 grün** (6 neue `ÜBERGABE-BLP:`) · `browser` **194 grün** (Knopf, kein Sprung, Nutzlast) ·
Gegenprobe `NUR_FALL="UEB-BLP:"` **4 gefangen · 0 blind** (einer war zuerst „aus falschem Grund": der echte Sprung nach
github.io verließ die Seite, bevor die Probe maß — jetzt fängt eine Route den Sprung und zählt ihn).
⚠ Am Tablet nicht gemessen; BookLedgerPro muss `workflow-needs` als Quelle kennen (dort nachgezogen).

## 🛡 Freier Text im Bauauftrag (2026-12-29, Auftrag der Hauptsitzung Workflow PDF Pro)

Der Bauauftrag geht an eine KI-Sitzung und sagt „verdeckt: ja“. Bis dahin kannte Modul 25 nur Kundenfelder und „Weitere Namen“: „klärt Frau …“, Listen und Anschriften im
freien Text blieben lesbar. Jetzt läuft jeder Text zuerst durch die Maske der Familienakte, danach wie bisher durch Modul 25 (Datum, Betrag, Mail, IBAN).
- **Zwei Durchgänge:** Was in einem Text eindeutig erkannt ist (mehrere Wörter, eine Zahl, ein Name hinter „Frau“/„Herr“), wird in allen anderen auch verdeckt. Einzelne Wörter
  („Klasse“, „Keine“) werden nicht gelernt, sonst wäre der Auftrag unlesbar.
- **Fehlt die Maske oder scheitert sie, geht nichts hinaus** (`grund: "maske"`), die Meldung nennt den Text nicht. `eigenesVorhaben` bleibt „verdeckt: nein“.
- **Fertige Platzhalter gehen als ‹aa› durch die Maske**: Ab drei Platzhaltern hält sie einen Text sonst für schon verdeckt und lässt alles andere stehen. Danach macht
  `assets/maske-laden.mjs` verschachtelte Platzhalter flach und gibt jedem „(verdeckt)“ der Maske (hinter „Anschrift:“, „Familienstand:“) einen eigenen, sonst ginge der Wert beim
  Einlesen verloren.
- **Neuer Text im Auftrag → immer durch `V.text`**, eine Person im eigenen Feld durch `V.wer`.
- Probe `tests/kern.mjs` „MASKE“, `tests/browser.mjs` „MASKE“, zwölf Gegenproben und `node tests/messung-maske.mjs 1200 <Startzahl>` (lauter verschiedene erfundene Vorgänge,
  Sollwert aus dem Erzeuger): lesbar, unnötig angehalten und Rückweg müssen 0 sein. **Bei jeder Änderung mit mehreren Startzahlen.**
- ⚠ Eine Kundennummer nur unter ihrer Tabellenüberschrift bleibt lesbar, bis die Quelle nachgezogen ist (gemeldet 29.12.2026).
- ⚠ Lesbar bleiben kann ein Name ohne jeden Zusammenhang („Zoraya Quendelin prüft …“, wenn er sonst nirgends erkennbar steht), ein Vorname allein und ein fremder Firmenname.
  Zu viel verdeckt wird „Keine Live-Abfrage“ (gilt der Maske als Name; an die Quelle gemeldet).
- BookLedgerPro bettet diese App ein und legt über `apps/blp-bruecke.js` seine eigene Maske darüber; beim Nachziehen dort die Probe `smoke_ki_wege` laufen lassen.

## Benannte Grenzen

- Platzhalter sind **keine Verschlüsselung**: der Klartext geht nur gar nicht erst hinaus. Was
  Modul 25 nicht erkennt („der einzige Bäcker in X"), bleibt stehen, bis es unter „Weitere
  Namen und Begriffe" eingetragen ist — dann in allen Fassungen.
- Interne **Notizen** gehen nicht in die MD; interne **Einträge** schon (als „nur intern"
  gekennzeichnet) — die MD geht an Klaus' eigene Sitzung, nicht an den Kunden.
- Alle Stunden-Spannen, Faktoren und Wiederverwendungs-Anteile sind **Schätzungen**, keine
  Messung. Vorlage-Zuordnung je Baustein: seit Stufe 2 alle 13 mit Vorlage nachgesehen; die
  zweitgenannten Workfloh-PDF-Page und Perfect-Skin-Fashion nicht (steht im Hinweis).
- Kalibrierung: die Stunden sind aus dem Brief übernommen (dort gemessen); **Bildschirme sind im
  Code gezählt**, nicht in der laufenden App; mycel-karte steht als „nicht gezählt" da.
- Sicherung: verschlüsselt (seit Stufe 2). ⚠ Ein kurzes Passwort lässt sich durchprobieren, wenn
  jemand die Datei hat. Die ganze Sicherung liegt beim Bauen einmal als Text im Speicher (große Anhänge).
- Mindestpreis je Auftrag: **nicht gebaut** (Klaus 2026-10-07: „nicht jetzt").
- Die Entwürfe vorab (Brief § 11) sind nicht als eigene Vorschau gebaut worden — die
  Gestaltung steht direkt in der App.
- ⚠ Nicht gemessen: Tablet, echtes „Als PDF speichern" im Druckdialog, Installieren am Gerät.

## Prüfen

```bash
npm install                       # playwright-core
npm test                          # tests/kern.mjs (ohne Browser) + tests/browser.mjs
NUR_ANKER=1 node tests/gegenprobe.mjs   # jeder Anker steht genau einmal (Sekunden)
npm run gegenprobe                # jeder eingebaute Fehler muss seine rote Zeile werfen
NUR_FALL="MD:" node tests/gegenprobe.mjs
```

Ohne Browser endet `npm test` mit **2** („nicht lauffähig" ist nie grün).
Die Gegenprobe arbeitet in Wegwerf-Kopien unter `/tmp`, nie im echten Baum.

Zuletzt gemessen (2026-10-07, Stufe 2): `kern` **133 grün · 0 ROT** · `browser` **90 grün · 0 ROT** ·
Gegenprobe, voller Lauf **57 gefangen · 0 blind · 0 aus falschem Grund · 0 tote Anker**. Vorher einzeln
gefahren: zwei neue Fälle waren erst „aus falschem Grund“ (die Probe stürzte bei fehlendem Blob bzw.
fehlendem Download-Knopf ab) — beide Proben geschärft und nachgefahren.

Davor (2026-10-07, Endstand Stufe 1): `kern` **104 grün · 0 ROT** · `browser` **62 grün ·
0 ROT** · Gegenprobe **36 gefangen · 0 blind · 0 aus falschem Grund · 0 tote Anker**. Beim
ersten vollen Lauf: 34 gefangen, 2 aus falschem Grund (ein Sabotage-Fall ließ die Probe
abstürzen statt rot zu werden; die Offline-Probe stolperte), beim Nachfahren war der
Offline-Fall **blind** (siehe oben) — alle drei geschärft und nachgefahren.

## Netzweit

Freibrief zum Selbst-Mergen · frisch von `origin/main` · Ton · kein PII · Ehrlichkeit:
[Sage-Protokol/docs/NETZWEIT.md](https://github.com/lausiklauskn-png/Sage-Protokol/blob/main/docs/NETZWEIT.md)


## 🛡 Prüfliste vor dem KI-Richter (Sage Bau 04.J, 2026-10-14)

Modul 04 kommt neu aus dem Kanon (Sage #1082). Der Richter prüft die Suchfrage und die Antworten fremder Knoten mit der Prüfliste (`pruefer-mail.js`). Fehlt die Liste, läuft er nicht. Eine Antwort, in der eine Anweisung an eine KI steht, geht nicht an die KI. Sie bekommt „gefahr“ und `ausgeschlossen: "ki-anweisung"`.
`assets/pruefer-mail.js` ist neu: byte-1:1 aus dem Auslieferungsprüfer, steht in der Kette direkt nach 04 und ist in `tests/kern.mjs` gepinnt. Wie die Module steht die Datei nicht im Installations-Vorrat. Gemessen im Browser: `prueflisteGeladen` ist true. Cache v23. Das Tablet ist nicht gemessen.

## ⬇ Installieren-Erklärtext ohne „Daten löschen“ (2026-10-18)

`assets/installieren.js` neu byte-1:1 aus Sage-Protokol (PR #1151). Der alte Rat „Websiteeinstellungen → Daten löschen“ ist ersetzt: auf `lausiklauskn-png.github.io` teilen sich alle Apps einen Speicher, das hätte die Daten ALLER Apps gelöscht. Pin `INSTALLIEREN_SHA` = `09c533b3…2193`, Cache v35, `installieren.js?v=2`.

**Nachtrag 2026-10-18 · Kontrast:** am Handy stand das Erklärfenster hell auf weiß (`color:inherit` erbt helle Schrift, `--flaeche` fehlt → weiß). `assets/installieren.js` neu byte-1:1 aus Sage (#1152, sha `874d2a29…8dc4`): nach dem Einhängen wird der Kontrast gemessen, unter 4,5 steht die Meldung fest `#1a1a1a` auf `#fff`. Pin `INSTALLIEREN_SHA` nachgezogen, `installieren.js?v=3`, Cache v36. ⚠ Am Tablet nicht gemessen.

**Nachtrag 2026-10-18 · Knopf in den Einstellungen:** `assets/installieren.js` neu byte-1:1 aus Sage (#1153, sha `e0644084…73c3`, enthält die Kontrast-Sicherung). Klaus: „Installieren-Button unter Einstellungen hinten.“ Das Skript-Tag trägt `data-in="#inhalt[data-reiter=einstellungen]" data-klasse="btn"`; `zeichne()` setzt dafür `data-reiter` an `#inhalt`. Im Browser gemessen (380 px): im Reiter Einstellungen steht `#installieren-einstellungen` als letztes Element, sichtbar; in anderen Reitern keiner; als App (standalone gestellt) beide weg. Ohne `data-in` von Hand gegengeprüft: 3 rote Zeilen. Pin nachgezogen, `installieren.js?v=4`, `app.js?v=13`, Cache v37. ⚠ Am Tablet nicht gemessen.

## Vier fertige Apps als Beispiele · Rückwärtstest (Klaus 2026-11-13)

Klaus: *„Diese Repos sollen als Beispiel für das Workflow Needs Programm sein … ergänzt durch die bereits gebauten Apps.“*
Neu im Register (nach den bisherigen sechs, nichts ersetzt): `familienakte`, `bookledgerpro`, `workflowpdfpro`, `privatebrainpro`
(`assets/daten/beispiel-*.js`). Inhalt aus den Repos (Merkmalslisten: Datei-Organizer `rueckwaertstest/<app>/REFERENZ.json`),
vier Fassungen je App nach der Git-Geschichte, Ist-Stunden aus Commit-Zeiten (Untergrenze, nur das jeweilige Repo),
Kundendaten erfunden, alles beauftragt (`grenzeManuell: "keine"`).

**Rückwärts geprüft** (Datei-Organizer `rueckwaertstest/ERGEBNIS.md`): Bauauftrag aus dem Beispiel → Bau-Agent ohne App-Kenntnis →
zwei Bewerter. Nach Korrektur Familienakte 90 %, BookLedgerPro 83 % der Kern-Merkmale, Workflow PDF Pro und Private Brain Pro 71 %.
12 simulierte Kunden erreichten 26–73 % (Grenze 80 %); was Needs dafür fehlt: Datei-Organizer `rueckwaertstest/NEEDS-LUECKEN.md`.

Aus dem Test behoben: **Namensteile des Ansprechpartners werden verdeckt** (ein Vorname stand im Klartext im Bauauftrag),
die **Summe nennt ihre Zuschläge** (alle 20 Baupläne sprachen die Abweichung an), der Kopf sagt, dass `repo` das Werkzeug ist,
ein Satz erklärt „Muss unter der Grenzlinie“. Neue Proben: `VERDECKT`, `SUMME` (rechnet nach), `SCHLÜSSIG` (jeder Muss-Bedarf hat
einen Baustein, jeder Baustein zeigt auf einen vorhandenen Bedarf — über alle Beispiele). Jede von Hand gegengeprüft (Fehler
eingebaut → genau diese Zeile rot). Gemessen: kern 357 grün, browser 194 grün (einmal von vier Läufen 1 ROT, nicht wiederholbar,
Zeile nicht festgehalten), Anker 123 · 0 tot. Cache v39. ⚠ Am Tablet nicht gemessen.

**Freibrief (Klaus 13.11.):** eigene geprüfte PRs (Proben grün) selbst nach `main` mergen und den Auftrag selbstständig zu Ende führen; sichtbare Umbauten an Needs erst als Vorschau (Brief Rückwärtstest).

## Alle Repos als Beispiele · Pro-Verbund gesamt · Mitarbeiter-Sterne (Klaus 2026-11-13)

Klaus: *„Die anderen Apps … sollen ebenfalls mit eingebaut werden … die Abstimmung der Mitarbeiter … dass ich am Ende sehe, was es
hätte gekostet. Die Familienakte und die Pro-Geschichte sollen zusammengeführt werden … die einzelnen Apps separat.“*
- Register jetzt **20 Beispiele**. Neu: `proverbund` (Familienakte + BookLedgerPro + Workflow PDF Pro + Private Brain Pro als ein
  Auftrag; Ist = Summe der vier, 179,0 · 312,9 · 424,9 · 517,9 h) und je ein Beispiel für `rezeptbuch`, `mixarium`, `mixariumpage`,
  `calculate`, `kimsync`, `workflohpage`, `dateiorganizer`, `needs`, `toolpoint` (Tomys Hub war schon da). Die vier Pro-Apps bleiben einzeln.
- **Mitarbeiter-Sterne** (`v.sterne`, Zeitpunkt Bedarf/Abnahme, Kürzel = Rolle, nie Namen, erfunden) an allen neuen und den vier Pro-Beispielen.
- **Was es gekostet hätte:** Tabellen → „Eigene Aufträge: Schätzung und Ist“ (Ist × Satz). Ist-Stunden aus Commit-Zeiten, Untergrenze.
- **Namensteile des Ansprechpartners** werden jetzt als **ganzes Wort** ersetzt (`teileErsetzen` in `bauauftrag.js`), nicht mehr über
  Modul 25: dessen letzte Sicherung sucht Teilzeichenketten, ein Nachname wie „Beispiel“ in „Beispielwert“ hielt den Bauauftrag an.
  Proben `VERDECKT` (3), gegengeprüft (ohne Ersetzen → 2 ROT, als Teilzeichenkette → 1 ROT).
- Gemessen: kern 499 grün, browser 194 grün, Anker 123 · 0 tot. Cache v40. ⚠ Die neuen Beispiele sind nicht rückwärts geprüft
  (Bau-Agent + Bewerter), nur mit dem Selbsttest (alle 18 Bereiche, Bauauftrag ok, keine Adressen). Am Tablet nicht gemessen.

## Rahmen nach dem Rückwärtstest (Klaus 2026-11-13: Ja zu F1–F6, A1–A5, U1, U2 in der Vorschau)

Vorschau mit Klaus' Wahl: https://claude.ai/artifact/UKsF4XLDoBMhFtVzSsHx8a (alle 14 Punkte Ja). Befund dazu: Datei-Organizer
`rueckwaertstest/NEEDS-LUECKEN.md`.
- **Neue Fragen** (`assets/kern/rahmen.js`, `WN.RAHMEN`, `WN.rahmen`): Bereich 10 Geräte (mehrfach) und „ohne Internet“ (eine Wahl),
  Bereich 12 eigene Programme (Chips + Freitext), Bereich 13 Datenort und Sicherung, Bereich 15 Budget-Rahmen in € (nur intern) und
  **„Nicht gewünscht“** mit eigener Kennung `N-nn`, am Bedarf (Bereich 6) „schlägt vor / macht es selbst / egal“ (`e.handeln`).
  Gespeichert an der Fassung: `protokoll.rahmen`, `protokoll.nicht`; ältere Fassungen haben nichts davon = „nicht erfragt“, nichts vorbelegt.
- **Bauauftrag:** Kopf `fassungsdatum` (A5), Satz „Gesamtauftrag“ ohne Vorgänger, Abschnitt **„## Rahmen“ vor „Zu tun“** (A1; ohne
  Angaben „noch nicht erfragt … nicht annehmen“), **„### Je Baustein: Vorlage und Abnahme“** (A2/A3: Vorlage, % wiederverwendet,
  Faktoren, Bereich-8-Sätze als Abnahme, auch die ohne Baustein), „Vollständiger Stand“ **nur noch JSON** (A4) mit `rahmen`, `nicht`,
  `handeln`; `standAnwenden` holt sie zurück. Budget nur mit `euro: ja`.
- **Kundenblatt:** Abschnitt „Rahmen“ (je nur bei freigegebenem Bereich), „Nicht gewünscht“ nur sichtbare; Budget nie.
- **Umfang:** Hinweis „nicht schlüssig“ (U1: Muss ohne Baustein, verwaiste Kennung) und „Schätzung über dem Budget-Rahmen“ (F6).
- **Katalog (U2):** `plattform`, `tresor`, `kalender`, `postfach` (Schätzungen, Vorlagen laut CLAUDE.md der Apps); gespeicherte Tabellen
  bekommen fehlende Vorgabe-Bausteine dazu (`fehlendeDazu`), eigene Zahlen bleiben.
- Gemessen: kern 529 grün · browser 201 grün (je einmal 1–2 ROT in BEISPIELE/ANSICHT, wechselnd, nicht wiederholbar — bekannte Schwankung) ·
  Gegenprobe `RAHMEN26:` 9 gefangen · 0 blind · Anker 132 · 0 tot. Cache v41. ⚠ Am Tablet nicht gemessen.

## Rahmen 2: Budget als Rate, Abgleich zwischen Geräten, Ort der KI (Klaus 2026-11-13, nach Runde 2)

Klaus: Budget „beide Möglichkeiten … Gesamtbetrag, aber auch einen monatlichen Betrag, womit der Gesamtbetrag abgegolten wird … oder
Wartungskosten mit einbauen“ · Abgleich: „heute Standard … Tablet im Restaurant, die Daten gehen sofort in die Küche“ · KI: „sowohl auf
dem Gerät, wenn gewünscht, als auch über einen Dienst … der Kunde wählt“ (Hardware ist eine eigene Entscheidung).
- Bereich 15: `budgetEuro` (einmalig), `budgetMonatEuro` (Rate), `budgetMonate` (Laufzeit), `budgetWartung` (Wartung in der Rate).
  `WN.rahmen.budget(f, s, zeitraum)`: Gegenwert = einmalig + Rate × Laufzeit; ohne Laufzeit der Kosten-Nutzen-Zeitraum, als „angenommen“ markiert.
  Nur intern und im Bauauftrag mit `euro: ja`; nie auf dem Kundenblatt.
- Bereich 10 `abgleich` (sofort · ab und zu · ein Gerät reicht), Bereich 14 `ki` (keine · nur auf dem Gerät · über einen Dienst · beides, der
  Nutzer wählt). Beide im Rahmen des Auftrags und auf dem Kundenblatt.
- Katalog `abgleich` (Vorlage Familienakte-Netzabgleich, Kim-sync; Schätzung). Umfang-Hinweise `WN.rahmen.hinweise`: mehrere Geräte ohne
  Abgleich-Baustein · Faktor KI ohne Ort · Faktor KI trotz „keine KI“.
- Gemessen: kern 545 · browser 205 grün · Gegenprobe `RAHMEN27:` 7 gefangen (einer erst aus falschem Grund — die Einlese-Probe startete
  von einer Kopie, die die Rate schon hatte; geschärft) · Anker 139 · 0 tot. Cache v42. ⚠ Am Tablet nicht gemessen.

## Beispiele an- und ausschalten · Rahmen an den App-Beispielen (Klaus 2026-11-14)

Klaus: *„die Beispiele für Workflow Needs, die wir an- und ausschalten können, also aus meinen gebauten Apps, dann testen“.*
- Neben „Laden“/„Alle laden“ stehen **„Entfernen“** (das gewählte Beispiel) und **„Alle Beispiele entfernen“** (mit Rückfrage), in
  Vorgänge und Einstellungen (`beispieleWeg` in `app.js`). Weg gehen NUR Vorgänge mit `v.beispiel`; eigene und Kopien bleiben.
  Wieder „Laden“ legt das Beispiel frisch an.
- `assets/daten/beispiel-rahmen.js` (lädt nach allen Beispielen) trägt für die 14 App-Beispiele Rahmen 1/2 nach: Geräte, Abgleich,
  ohne Internet, eigene Programme, Datenort, Sicherung, Ort der KI, „Nicht gewünscht“ (eine Kennung `N-nn` in allen Fassungen) und
  „schlägt vor / macht es selbst“ (per Muster am Bedarfstext). Budget nur bei `calculate` (einmalig) und `kimsync` (Rate) — erfunden,
  damit der Budget-Hinweis zu sehen ist. `WN.beispiel.rahmenSetzen(id, angaben)`; `registrieren` ersetzt an derselben Stelle.
- Proben: kern `RAHMEN-BSP` (28), browser `AUSSCHALTEN` (5); Gegenproben von Hand (neue N-Kennung je Fassung → ROT, Rahmen fehlt → ROT,
  „Alle entfernen“ nimmt eigene mit → 2 ROT). Gemessen: kern 573 · browser 210 · Anker 139 · 0 tot. Cache v43.

## Rückwärtsprüfung aller App-Beispiele K3/K4 (Klaus 2026-11-14)

Datei-Organizer `rueckwaertstest/beispiele-2026-11-14/ERGEBNIS.md`: alle 13 Einzel-Beispiele bestehen (90–100 % nach Nachbesserung),
Pro-Verbund gesamt 57 % (beschreibt den Verbund; Fachfunktionen in den vier Einzel-Beispielen — Entscheidung bei Klaus).
- Behoben in den Beispielen: offene Fragen mit Frist vor dem Fassungsdatum gelten in späteren Fassungen als geklärt (`rahmenAnwenden`,
  Probe `RAHMEN-BSP … keine offene Frage mit einer Frist vor dem Datum`), Rahmen-Widersprüche, Muss-Sätze (`muss` in `beispiel-rahmen.js`,
  nur letzte Fassung) für Kim-sync, Mixarium, Rezeptbuch, Werbetechnik-Vorlage, Workflow PDF Pro, Needs.
- ⚠ K4 ist nicht unabhängig (Muss-Sätze nach der Fehlliste geschrieben). Sechs Lücken in Needs selbst stehen im Ergebnis (u. a. offene
  Frage „geklärt“, „nur auf dem Gerät“ bei Mehrfachwahl, „ohne Internet: immer“ missverständlich) — erst Vorschau, Klaus' Ja.
- Gemessen: kern 587 · browser 210 · Anker 139 · 0 tot. Cache v44.

## Drei Widersprüche aus der Rückwärtsprüfung aufgelöst (Klaus 2026-11-14: „löse diese Widersprüche selber auf … Ja für den Bau“)

- **Offene Frage abhaken:** Bereich 18 hat je Frage den Knopf „✓ geklärt?“ (`[data-geklaert]`) → `e.geklaert` (Datum) und Feld
  „Antwort“ (`e.antwort`). Bauauftrag: unter „Offene Punkte“ nur Ungeklärte, darunter „### Geklärt“ mit Datum und Antwort (verdeckt);
  Stand-JSON und `standAnwenden` tragen beides; Kundenblatt (`eintragExtern`) und Bedarfsanalyse zeigen „✓ geklärt …: Antwort“;
  Abhaken ist im Fassungsvergleich eine Änderung. Beispiele haken überfällige Fragen jetzt ab (geklärt am Tag der Frist) statt sie zu entfernen.
- **Datenort:** „nur auf dem Gerät“ heißt „auf dem Gerät“ (Mehrfachwahl neben Server/Cloud). Die KI-Wahl „nur auf dem Gerät“ bleibt (Einzelwahl).
- **Ohne Internet:** „ja, immer“ heißt „ja, alles Wichtige geht ohne Internet (Netz nur für ausdrücklich gewählte Dienste)“.
- Proben: kern `GEKLÄRT` (5) + `RAHMEN-TEXT`, browser `GEKLÄRT` (2); Gegenprobe (Trennung offen/geklärt weg → ROT). Gemessen: kern 593 ·
  browser 212 · Anker 139 · 0 tot. Cache v45. ⚠ Am Tablet nicht gemessen.

## Workflow Needs Pro – Android-App und Windows-App (Klaus 2026-11-15)

Klaus: *„Workflow Needs und Calculate zu einer APK und einer Windows-Version bauen und sie Pro nennen.“* Gebaut nach dem Vorbild
Datei-Organizer Pro (Capacitor 8.5.3 bzw. Tauri 2 + Java-Engine). Die PWA bleibt unverändert („Workflow Bedarfsanalyse“).
- **Die App wird an EINER Stelle erkannt:** `native/wn-native.js` (nur im App-Paket, vor `assets/app.js`): Name „Workflow Needs Pro“,
  `<a download>` → Speichern-Fenster (`WnDateien.speichern`), `window.print()` → Androids Druckdienst (`WnDrucken`; Windows druckt selbst),
  kein Installieren-Knopf, Updates vom eigenen Server (`WnUpdates`, still, Fassung im Kopf). Speicher-Namen unverändert.
- **Web-Paket:** `tools/native/prepare-web.mjs` nimmt Laufzeit-Dateien aus `git ls-files` byte-gleich, ohne `sw.js`; index.html nur mit
  Klebstoff und ohne Service-Worker-Anmeldung (Anker geprüft). Wer `index.html` um die SW-Anmeldung oder das app.js-Tag herum ändert,
  zieht `SW_BLOCK`/`ANKER` dort nach – sonst bricht der App-Bau (gewollt).
- Paket/Kennung `de.familyprojekt.workflowneeds`, Fassung 1.0.0 (versionCode 1000), Update-Feed `family-projekt.de/updates/workflow-needs/`,
  öffentlicher Update-Schlüssel **noch leer** (Platzhalter → „nicht eingerichtet“). Signier-Freigabe `WN_SIGNING_UNLOCK` (Umgebung
  `android-production`), noch nicht angelegt. **Nichts veröffentlichen ohne Klaus' Wort**; `signing-identity.yml` und `*-release.yml` nur von Hand.
- `android/`, `windows/`, `tools/native`, `tools/signing` liegen mit auf Pages (Jekyll): keine Verweise, kein `node_modules`, in `.md`
  keine doppelten geschweiften Klammern.
- Proben: `node tools/native/test-native.mjs`, `node windows/engine/test.mjs`, `node windows/engine/protocol-test.mjs`,
  `NODE_PATH=windows/node_modules node windows/tools/test-bruecke.mjs`; Bau nur in GitHub (`android.yml`, `windows.yml`).
  Alles Weitere und was Klaus einmalig tun muss: `docs/ANDROID.md`, `docs/WINDOWS.md`. ⚠ Nicht am Gerät gemessen.
