# Lunge und Atmung

Statisches Lernmodell zur Atemmechanik für die Sekundarstufe I. [Lernmodell öffnen](https://hinnerk-1.github.io/atmung-3d/)

## Lokal starten

Im Projektordner `python3 -m http.server 8080` starten und [localhost:8080](http://localhost:8080) öffnen. Der HTTP-Server lädt die nativen JavaScript-Module. Installation, Build-Prozess, externes CDN und Backend entfallen.

## Dateien

- `index.html`, `style.css`, `main.js` – Oberfläche, Steuerung und Lernweg.
- `src/content.mjs` – Stationstexte, Bildanker und Aufgaben.
- `src/model.mjs` – Atemstellung, Flussrichtung und Verformungsfeld.
- `src/specimen.mjs` – Lokale WebGL-Texturverformung und Funktionsannotation. Beim Ausfall von WebGL übernimmt ein SVG-Funktionsschema auf derselben Illustration. Luftstrom und Anzeigen bleiben steuerbar.
- `assets/brustkorb.webp` – Quelle `Gemini_Lunge_I_korrigiert.webp` (22.12.2026), freigegebene Brustkorbansicht mit zwei Kuppeln, 2048 × 1365 px. Optimiert mit `cwebp -q 72 -m 6`. Anatomie, Animation und SVG-Ersatz verwenden dasselbe Bild.
- `assets/pleura.jpg` – Original `Gemini_Lunge_I_korrigiert.jpeg` (Gewebeblock, 2496 × 1664 px). Auslieferung als `assets/pleura.webp` mit `cwebp -q 66 -m 6 -resize 2048 1365`.
- `assets/brustkorb.jpg` und `assets/einatemstellung.jpg` sind historische Entwürfe. Die Anwendung lädt sie nicht.
- [Auftrag](AUFTRAG.md), [Gestaltungsreferenz](DESIGN.md) und [Recherche](RECHERCHE.md).

## Prüfen und veröffentlichen

`node --test tests/model.test.mjs` prüft Atemphasen, Druckausgleich, Bewegungsrichtung und Verformungsgeometrie.

GitHub Pages veröffentlicht den statischen Inhalt aus `main` und dem Wurzelverzeichnis. `.nojekyll` erlaubt die Veröffentlichung ohne Jekyll-Konvertierung.
