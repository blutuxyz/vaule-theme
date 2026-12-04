# vaule

Ein eigenes Theme für das Pterodactyl Panel 2.0. Ruhig, linksbündig, mit Seitenleiste, hell und dunkel.

Getestet mit `v2.0.0-beta.4` (lokales Panel mit simuliertem Wings). Das Panel 2.0 ist noch Beta, ein Update kann das Theme also brechen.

## Was anders ist

- Eigener Login mit geteiltem Layout und Wortmarke statt Logo
- Seitenleiste statt Navigation oben, am Handy ein Menü
- Serverliste als Tabelle mit RAM, CPU, Adresse und Namensfilter
- Serverseiten mit Tabs, Power Buttons im Kopf, Konsole neben den Werten
- Eigene Farben für Konsole, Datei Editor, Dialoge, Tabellen und Admin Bereich
- Schriften: Schibsted Grotesk und Red Hat Mono, beide liegen dem Theme bei (SIL Open Font License)

## Installieren (über das Panel)

1. [`releases/vaule-1.0.0.pteroext`](releases/vaule-1.0.0.pteroext) herunterladen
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
| `src/theme.css` | Farben, Schriften, Abstände für hell und dunkel |
| `src/skins.ts` | Aussehen der Bausteine (Buttons, Karten, Tabellen, ...) |
| `src/theme.tsx` | Welche Ansichten ersetzt werden |
| `src/views/` | Die neu gebauten Seiten |

## Grenzen

- Der Admin Bereich ist umgefärbt und hat die neue Seitenleiste, die einzelnen Admin Seiten sind aber nicht neu gebaut
- Die Suche auf der Serverliste filtert nur die aktuelle Seite
- Mit einem echten Node noch nicht getestet
