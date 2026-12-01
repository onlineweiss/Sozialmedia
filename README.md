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
- `App.tsx` – Feed und Filter (Plattformen, Themen, Ausblenden, Lieblingskonten)

## Stand der Quellen
| Quelle | Status |
|---|---|
| Bluesky | echt (öffentliche API) |
| Facebook, Instagram, TikTok, X | Demo-Daten |

Offizielle APIs erlauben keinen Zugriff auf den persönlichen Feed:
Meta Graph API nur eigene Seiten/Business-Konten, X API kostenpflichtig,
TikTok ohne Feed-API. Anbindung erfolgt je Plattform als eigener Connector.
