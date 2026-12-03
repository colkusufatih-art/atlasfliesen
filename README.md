# Atlas Fliesen GmbH · Website

Neue 3D-Scroll-Website für www.atlasfliesen.de, gebaut nach dem Skill `10k-websites` (reines HTML, CSS und JavaScript, kein Build-Schritt).

## Ordner
- `site/`: alles, was online geht (Deploy-Ordner). `index.html`, `impressum.html`, `datenschutz.html`, `404.html`, `robots.txt`, `sitemap.xml`, `.htaccess`, `assets/`
- `review/`: Rohdaten, Originalfotos, KI-Rohvideos, Designpaket. **Geht nicht online.**
- `10k-websites/`: der Skill (nicht Teil der Seite)

## Lokal ansehen
```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory site
```
Dann http://localhost:4173 im Browser öffnen. Ein Doppelklick auf `index.html` zeigt nur das Standbild statt des Scroll-Videos (Browser blockieren das Video bei file://).

## Vor dem Livegang (TODO)
1. **Web3Forms:** Access Key ist eingetragen (Formular „Atlas Fliesen“ auf web3forms.com). Nach dem Livegang einmal eine Testanfrage senden und prüfen, ob sie bei info@atlasfliesen.de ankommt.
2. **Datenschutz:** Hoster IONOS, Web3Forms und Stand (Dezember 2026) sind eingetragen. Offen: AV-Vertrag im IONOS-Kundenkonto abschließen, Text rechtlich prüfen lassen.
3. **Öffnungszeiten:** stehen auf der alten Seite nicht. Falls gewünscht, ergänzen (dann auch `openingHours` im JSON-LD).
4. **Google:** In der Search Console angemeldet. `https://atlasfliesen.de/sitemap.xml` einreichen und ein Google-Unternehmensprofil mit identischer Adresse/Telefon pflegen.

## Veröffentlichen bei IONOS
Empfohlen: über den vorhandenen IONOS-Webspace, auf dem auch die alte Seite liegt.
1. Im IONOS-Kundenkonto unter Hosting die SFTP-Zugangsdaten nachsehen (Server, Benutzer, Passwort).
2. Mit einem SFTP-Programm (z. B. FileZilla) verbinden und den Ordner öffnen, auf den www.atlasfliesen.de zeigt (unter Domains & SSL steht das Zielverzeichnis).
3. Die alte Seite dort vorher in einen Unterordner oder lokal sichern.
4. Den **Inhalt** von `site/` hochladen (nicht den Ordner selbst), inklusive der versteckten Datei `.htaccess`.
5. Im Kundenkonto prüfen, dass SSL für www.atlasfliesen.de aktiv ist, dann die Seite im Browser testen.

Alternative: IONOS Deploy Now mit diesem GitHub-Repo verbinden (kein Build-Schritt, Ausgabeordner `site`). Dann geht jede Änderung in `main` automatisch online. Prüfen, ob die Weiterleitungen aus `.htaccess` dort greifen.

## Änderungen an CSS, JS oder Icons
Der Server lässt Browser CSS und JS einen Monat lang zwischenspeichern. Deshalb hängt an `site.css`, `site.js` und `atlas-logo.svg` in allen HTML-Dateien ein `?v=...`. Bei jeder Änderung an diesen Dateien die Versionsnummer in **allen** HTML-Dateien erhöhen, sonst sehen Besucher die alte Version.

## Logo
Original: `site/assets/img/logo_atlas.svg`. Daraus erzeugt: `site/assets/img/atlas-logo.svg` (Symbol mit `currentColor`, im Header/Footer per `<use>` eingebunden), `favicon.svg`, `apple-touch-icon.png`, `logo.png` (JSON-LD).

## SEO-Grundlagen
Title und Description pro Seite, Canonical, Open Graph, JSON-LD (`HomeAndConstructionBusiness`, `WebSite`, `FAQPage`) mit echten Firmendaten, sitemap.xml, robots.txt, 301-Weiterleitungen alter URLs (`gallery-detail.html`, `index.html`) in `.htaccess`, sprechende Bilddateinamen und Alt-Texte, lokale Keywords (Fliesenleger Ingolstadt, München).
