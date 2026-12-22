# Lunge und Atmung

Statisches Lernmodell zur Atemmechanik für die Sekundarstufe I. [Lernmodell öffnen](https://hinnerk-1.github.io/atmung-3d/)

## Lokal starten

Im Projektordner `python3 -m http.server 8080` starten und [localhost:8080](http://localhost:8080) öffnen. Der HTTP-Server lädt die nativen JavaScript-Module. Installation, Build-Prozess, externes CDN und Backend entfallen.

## Dateien

- `index.html`, `style.css`, `main.js` – Oberfläche, Steuerung und Lernweg.
- `src/content.mjs` – Stationstexte, Bildanker und Aufgaben.
- `src/model.mjs` – Atemstellung, Flussrichtung und Verformungsfeld.
- `src/specimen.mjs` – Lokale WebGL-Texturverformung und Funktionsannotation. Beim Ausfall von WebGL übernimmt ein SVG-Funktionsschema auf derselben Illustration. Luftstrom und Anzeigen bleiben steuerbar.
- `assets/brustkorb.jpg` und `assets/pleura.jpg` – originale Gemini-Illustrationen II und III_korrektur mit 2496 × 1664 px. Die beim Arbeiten umbenannten Dateien heißen in der Quellablage `Gemini_Generated_Image_Lunge_I.jpeg` und `Gemini_Generated_Image_Lunge_II.jpeg`. Die Bildausschnitte sind in CSS definiert.
- `assets/brustkorb.webp` und `assets/pleura.webp` – die ausgelieferten Fassungen mit 2048 px Breite, erzeugt mit `cwebp -q 80 -m 6 -sharp_yuv -resize 2048 0`.
- `assets/einatemstellung.jpg` – korrigierte Fassung von Bild IV. Sie zeigt den vollständig eingeatmeten Zustand, den die Anwendung aus Bild II berechnet.
- [Auftrag](AUFTRAG.md), [Gestaltungsreferenz](DESIGN.md) und [Recherche](RECHERCHE.md).

## Prüfen und veröffentlichen

`node --test tests/model.test.mjs` prüft Atemphasen, Druckausgleich, Bewegungsrichtung und Verformungsgeometrie.

GitHub Pages veröffentlicht den statischen Inhalt aus `main` und dem Wurzelverzeichnis. `.nojekyll` erlaubt die Veröffentlichung ohne Jekyll-Konvertierung.
