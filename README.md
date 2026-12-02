# Sozialmedia – Überblick-App

Native Handy-App (Expo / React Native, TypeScript), die Beiträge aus mehreren
Social-Media-Quellen in einer gefilterten, nach Relevanz sortierten Liste zeigt.

## Start
```
npm install
npm start      # QR-Code mit der Expo-Go-App scannen
npm test
npm run typecheck
```

## Aufbau
- `src/core/digest.ts` – Filter, Deduplizierung, Relevanz-Sortierung (getestet)
- `src/connectors/` – ein Modul pro Plattform (`Connector`-Interface)
- `src/components/MediaView.tsx` – Bilder, Karussell und Videos (expo-video)
- `App.tsx` – Feed und Filter (Plattformen, Themen, Ausblenden, Lieblingskonten)

## Stand der Quellen
| Quelle | Status |
|---|---|
| Bluesky | echt (öffentliche API) |
| Facebook-Seite, Instagram-Business | echt, sobald in den Filtern Seiten-ID, Seiten-Token und Instagram-ID eingetragen sind (Meta Graph API, Tokens im Keystore) |
| TikTok, X | Demo-Daten |

### Bilder und Videos
Connectors füllen `Post.media`. Instagram: Bild, Video, Karussell. Facebook: Foto, Album, Video.
Bluesky: Bilder und HLS-Video. Videos laden erst nach Antippen. Liefert Meta keine direkte
Video-Adresse, öffnet ein Tipp den Beitrag im Browser. Filter „Nur Beiträge mit Bild/Video“ vorhanden.

### Meta-Zugang einrichten
1. App auf developers.facebook.com anlegen, Instagram-Konto mit der Facebook-Seite verknüpfen.
2. Im Graph API Explorer ein Seiten-Zugriffstoken mit `pages_read_engagement`, `pages_show_list`, `instagram_basic` erzeugen (langlebig machen).
3. Seiten-ID, Token und Instagram-Business-ID in der App unter „Filter“ eintragen.

Offizielle APIs erlauben keinen Zugriff auf den persönlichen Feed:
Meta Graph API nur eigene Seiten/Business-Konten, X API kostenpflichtig,
TikTok ohne Feed-API. Anbindung erfolgt je Plattform als eigener Connector.
