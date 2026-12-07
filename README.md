# vaule

Ein komplett eigenes Theme für das Panel 2.0. Alles ist aus Blöcken gebaut: Voxel Buttons mit Unterkante, isometrische Würfel, eigene Ladeanimation, eigenes Layout. Hell und dunkel.

Getestet mit `v2.0.0-beta.4` (lokales Panel mit simuliertem Wings). Das Panel 2.0 ist noch Beta, ein Update kann das Theme also brechen.

## Was drin ist

**Minecraft Werkzeuge** (nur bei Servern, deren Egg das EULA Feature hat, also alle Minecraft Eggs):

- **Spieler:** wer gerade online ist (über den `list` Befehl), Whitelist an und aus, Spieler hinzufügen und entfernen, Operatoren, Bans und IP Bans aufheben, Kicken und Bannen mit Grund. Hinzufügen braucht den laufenden Server, Entfernen geht auch offline (dann direkt in den JSON Dateien).
- **Plugins und Mods:** Suche auf Modrinth mit Filter für Server Software (Paper, Spigot, Purpur, Velocity, BungeeCord, Fabric, Forge, NeoForge, Quilt) und Minecraft Version. Installieren lädt die passende Datei direkt über Wings in `/plugins` oder `/mods`. Installierte Jars ein und ausschalten (umbenennen zu `.jar.disabled`) oder löschen.
- **Properties:** `server.properties` als Formular, gruppiert nach Gameplay, Welt und Zugang, mit Erklärungen. MOTD Editor mit Farb und Format Knöpfen und einer Vorschau wie in der Multiplayer Liste. Unbekannte Einstellungen unter "Everything else". Kommentare und Reihenfolge der Datei bleiben erhalten.
- **Welten:** Weltordner erkennen (über `level.dat`), zwischen Welten wechseln, neue Welt mit Seed anlegen, Welt löschen (mit Namen bestätigen).

**Aussehen:**

- Leiste oben mit Bereichen und Suche, im Server eine Seitenliste mit "Minecraft" und "Server". Am Handy eine Schublade und eine Leiste mit den Server Seiten.
- Block Buttons mit Unterkante, die sich beim Klick eindrücken, Würfel als Statusanzeige, Blockreihen als Auslastung, Balken aus Blöcken als Graphen, eigener Lader aus hüpfenden Blöcken, Login mit einer Insel aus Würfeln, die einmal beim Laden reinfallen.
- Sonst ruhig: eine Schrift, keine Großbuchstaben Labels, keine Verläufe, keine Karten in Karten, keine Einblend Animationen.
- Alle 31 Bausteine des Panels neu gestylt, dadurch passen auch Dateien, Datenbanken, Backups, Account und Admin.
- Kein Hinweis aufs Original: eigenes Tab Icon, eigene Bilder statt der Panel Illustrationen, keine Copyright Zeile, Links zur Original Seite ausgeblendet.

## Installieren (über das Panel)

1. [`releases/vaule-2.1.0.pteroext`](releases/vaule-2.1.0.pteroext) herunterladen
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
| `src/mc/` | Spieler, Plugins, Properties und Welten |
| `src/images/blocks.svg` | Bild für Fehler und 404 Seiten |

## Grenzen

- Die einzelnen Admin Seiten sind nicht neu gebaut, nur über die Bausteine umgestylt
- Der Tab Titel kommt aus dem Panel Namen (`APP_NAME`), den stellst du im Panel ein
- Die Suche auf der Serverliste filtert nur die aktuelle Seite
- Mit einem echten Node noch nicht getestet
- Plugin Installation braucht, dass Wings Downloads erlaubt (`api.disable_remote_download` darf nicht `true` sein)
- Spielerköpfe kommen von mc-heads.net, ist der Dienst weg, steht der Anfangsbuchstabe da
