# vaule

Ein komplett eigenes Theme für das Panel 2.0. Alles ist aus Blöcken gebaut: Voxel Buttons mit Unterkante, isometrische Würfel, eigene Ladeanimation, eigenes Layout. Hell und dunkel.

Getestet mit `v2.0.0-beta.4` (lokales Panel mit simuliertem Wings). Das Panel 2.0 ist noch Beta, ein Update kann das Theme also brechen.

## Was drin ist

- **Layout:** schmale Leiste links mit Block Kacheln, daneben ein Bereichs Panel (Server Seiten, Account, Admin), oben eine Leiste mit Seitentitel und Suche. Am Handy: Symbole oben, Bereichs Panel als Schublade von rechts, Server Seiten als Chips.
- **Login:** eigene Szene aus isometrischen Würfeln, die beim Laden einzeln reinfallen und schweben. Passwort anzeigen Knopf.
- **Serverliste:** Karten mit Würfel in Statusfarbe, CPU, RAM und Disk als Blockreihen, Start oder Restart direkt auf der Karte, Zähler für online, offline, gesamt.
- **Server:** Kopfblock mit Würfel, Status Leuchte, Adresse und Power Buttons. Konsole als Bildschirm mit Titelleiste und Prompt, Werte als Blockkacheln, Graphen als Balken aus Blöcken.
- **Alle 31 Bausteine** des Panels neu gezeichnet (Buttons, Felder, Karten, Tabellen, Dialoge, Menüs, Badges, Schalter, Checkboxen, Toasts, Ladebalken...), dadurch sehen auch Dateien, Datenbanken, Backups, Account und Admin Bereich passend aus.
- **Animationen:** Seiten steigen beim Wechsel auf, Karten kommen gestaffelt rein, Buttons drücken sich ein, Dialoge fallen von oben rein, Leuchte pulsiert bei laufenden Servern, Blöcke beim Installieren bauen sich immer wieder auf. Wer im System "weniger Bewegung" eingestellt hat, bekommt keine.
- **Kein Hinweis aufs Original:** eigenes Tab Icon, eigene Bilder statt der Panel Illustrationen, keine Copyright Zeile, Links zur Original Seite ausgeblendet.
- Farben und Schriften (Schibsted Grotesk, Red Hat Mono) wie in 1.x.

## Installieren (über das Panel)

1. [`releases/vaule-2.0.0.pteroext`](releases/vaule-2.0.0.pteroext) herunterladen
2. Im Panel: **Admin → Extensions → Install**
3. Datei auswählen, **Enable after install** anhaken, **Install**
4. **Admin → Themes**: bei Vaule zuerst **Preview for me** zum Anschauen, dann **Activate**
5. Seite neu laden

Beim Docker Image liegen Extensions in den Volumes `/app/extensions` und `/app/public/assets/extensions`. Solange beide gemountet sind, überlebt das Theme ein Redeploy.

## Einstellungen

**Admin → Themes → Vaule → Settings**

| Feld | Bedeutung | Standard |
| --- | --- | --- |
| Wordmark | Name oben links und am Login | `vaule` |
| Sign-in line | Satz unter dem Namen am Login | `Private game servers.` |
| Logo | Bild, ersetzt die Wortmarke | leer |

## Zurück zum Standard

| Situation | Lösung |
| --- | --- |
| Normal wechseln | **Admin → Themes → Classic → Activate** |
| Oberfläche kaputt | `https://dein-panel/?safe_mode=1` öffnen, wieder aus mit `?safe_mode=0` |
| Gar nichts geht | Im Panel Container: `php artisan p:theme:reset` |

Im Container bist du über das Coolify Terminal, oder per SSH:

```bash
docker ps --format '{{.Names}}' | grep -i panel
docker exec -it <container-name> php artisan p:theme:reset
```

## Neue Version einspielen

Neue `.pteroext` wie oben hochladen. Das Panel fragt, ob die installierte Version ersetzt werden soll.

## Selber bauen

Du brauchst einen Checkout vom Panel (gleiche Version), weil das Theme das SDK von dort nimmt.

```bash
git clone --branch v2.0.0-beta.4 https://github.com/pterodactyl/panel.git
cd panel
# Panel einmal normal aufsetzen (composer install, npm ci, npm run build, .env)
git clone https://github.com/blutuxyz/vaule-theme.git extensions/vaule
cd extensions/vaule
npm install --legacy-peer-deps

npm run dev          # baut bei jeder Änderung neu
npm run typecheck
npm run build
npm run pack         # erzeugt vaule-<version>.pteroext
```

Für `npm test` vorher einmal im Panel Ordner `node scripts/build-sdk-testing.mjs` ausführen.

Vor einem neuen Release die Version in `extension.json` hochzählen und das Paket nach `releases/` kopieren.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/theme.css` | Farben, Block System, Animationen, Shell |
| `src/skins.tsx` | Alle 31 Bausteine, plus eigener Spinner |
| `src/theme.tsx` | Welche Ansichten ersetzt werden |
| `src/views/` | Die neu gebauten Seiten und Teile |
| `src/images/blocks.svg` | Bild für Fehler und 404 Seiten |

## Grenzen

- Die einzelnen Admin Seiten sind nicht neu gebaut, nur über die Bausteine umgestylt
- Der Tab Titel kommt aus dem Panel Namen (`APP_NAME`), den stellst du im Panel ein
- Die Suche auf der Serverliste filtert nur die aktuelle Seite
- Mit einem echten Node noch nicht getestet
