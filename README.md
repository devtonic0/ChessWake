# ChessWake

A chess-themed alarm clock for iOS and Android. When an alarm fires, you must solve a chess puzzle (typically mate-in-N) to dismiss it — no snooze without thinking.

Built with **Expo**, **React Native**, and **chess.js**.

## Features

- **Alarm scheduling** — one-time and recurring alarms (recurring requires premium tier in UI)
- **Chess puzzle gate** — solve a puzzle from bundled JSON before the alarm stops
- **ELO tracking** — local difficulty adjustment via AsyncStorage
- **Local notifications** — Expo Notifications triggers the puzzle screen
- **Freemium UI** — subscription screen with tier comparison (IAP is stubbed for demo; wire real store products before production)

## Requirements

- Node.js 18+
- npm or yarn
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npx expo`)
- iOS Simulator / Android emulator / physical device with Expo Go or a dev build

## Quick start

```bash
git clone https://github.com/devtonic0/ChessWake.git
cd ChessWake
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i` / `a` for simulators.

### Permissions

- **Notifications** — required for alarms to fire and open the puzzle screen

## Project structure

```
ChessWake/
├── App.tsx                 # Navigation + alarm notification handler
├── src/
│   ├── screens/            # Home, AlarmSettings, ChessGame, Settings, Subscription
│   ├── services/           # Alarm, Puzzle, Elo, Subscription (mock IAP)
│   ├── components/         # ChessBoard, ChessClock, AlarmPreview, Button
│   └── types/
├── assets/
│   ├── puzzles/            # mate_puzzles.json
│   └── pieces/             # Piece PNGs
└── app.json
```

## Puzzle data

Puzzles live in `assets/puzzles/mate_puzzles.json`. Each entry includes FEN, solution moves, and metadata. Expand this file for production; sample puzzles are included for development.

## Premium / in-app purchases

`SubscriptionService` currently **mocks** purchases for development. Before shipping:

1. Configure App Store / Play Console products matching SKUs in `SubscriptionService.ts`
2. Integrate `expo-in-app-purchases` or RevenueCat
3. Update bundle identifier in `app.json` (default: `com.example.chesswake`)

## Configuration

Edit `app.json` for:

- `expo.name`, `slug`, icons, splash
- `ios.bundleIdentifier` / `android.package`

Remove the `extra.eas.projectId` block if you use your own EAS project.

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Expo dev server |
| `npm run android` | Open on Android |
| `npm run ios` | Open on iOS |
| `npm run lint` | ESLint |

## License

MIT — see [LICENSE](./LICENSE).

## Contributing

Issues and PRs welcome. Do not commit API keys or store credentials.
