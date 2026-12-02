# Cadence

**An adaptive, offline-first timer for real life.** Chain multi-stage routines, run deep-focus sessions, and track honest streaks — with no account, no framework, and your data never leaving your browser.

[![CI](https://github.com/AugmentChris/cadence/actions/workflows/ci.yml/badge.svg)](https://github.com/AugmentChris/cadence/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Vanilla JS](https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e?logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-installable_&_offline-5a0fc8)

### ▶ [Live demo — augmentchris.github.io/cadence](https://augmentchris.github.io/cadence/)

Installable on desktop and Android. Works offline after the first visit.

<p align="center">
  <img src="docs/demo.gif" width="480" alt="A Laundry chain running in Cadence: Wash, a wrap-up buffer, Transfer, another buffer, and Dry advance automatically until the chain completes">
  <br>
  <sub>A 110-minute <i>Laundry</i> chain, sped up: stages and wrap-up buffers advance on their own.</sub>
</p>

---

## Why I built it

Pomodoro timers assume every task is a 25-minute block. Real routines aren't: laundry is *wash → transfer → dry*, a workout is *warm-up → sets → cool-down*. Cadence models a task as a **chain of stages** that advances itself, with an optional wrap-up buffer between stages.

## Features

- **Multi-stage routines (chains)** — build sequences like *Laundry: 35 min wash → 5 min transfer → 60 min dry*. Stages advance automatically, with per-stage notifications.
- **Smart buffer** — an optional 5-minute wrap-up between stages.
- **Focus Room** — a single-session timer with a custom duration, an optional intention, a reflection prompt afterwards, and a streak counter plus a year-long heatmap built only from real session history.
- **Ambient soundscapes** — rain, brown noise, and ocean waves **synthesized live with the Web Audio API**. No audio files, no streaming.
- **Backup & restore** — export or import everything as JSON, so clearing the browser doesn't wipe your history.
- **Light & dark themes** — follows your device setting automatically, or pick System / Dark / Light in Settings. Both palettes are built from shared CSS variables, so switching is instant.
- **Settings & transparency** — mute the chime, toggle notifications, see exactly what's stored on the device, and clear it.

### Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshot-routines.png" width="240" alt="Home screen with saved chains and a grid of preset daily routines"><br><sub>Saved chains + preset routines</sub></td>
    <td align="center"><img src="docs/screenshot-chain-editor.png" width="240" alt="Chain editor with Wash, Transfer and Dry stages and the Smart Buffer toggle enabled"><br><sub>Chain editor with Smart Buffer</sub></td>
    <td align="center"><img src="docs/screenshot-focus-session.png" width="240" alt="Focus Room mid-session with an intention, a progress ring, a 23-day streak and a 12-week heatmap"><br><sub>Focus Room: streak + heatmap</sub></td>
  </tr>
</table>

<sub>Captured with demo data via <a href="scripts/readme-media">a Playwright script</a>, so the images can be regenerated whenever the UI changes.</sub>

## Engineering decisions

| Decision | Why |
|---|---|
| **Vanilla JS + native ES modules, no build step** | ~100 KB of source, instant load, nothing to keep updated. 14 focused modules (`chain`, `focus`, `persistence`, `soundscape`, …) instead of one large script. |
| **Wall-clock countdown** | The timer recomputes from a stored `endTime` instead of counting ticks, so it stays accurate when the browser throttles background tabs. |
| **Offline-first service worker** | A versioned cache-first strategy precaches the app shell; old caches are removed when a new version activates. |
| **Privacy by design** | No accounts, no analytics, no tracking. All user data stays in `localStorage`; the only network requests are for web fonts and routine images, and a strict CSP enforces that. |
| **Defensive persistence** | `localStorage` and imported backups are treated as untrusted input: every load is schema-checked so corrupt or hand-edited data can't crash the UI. |
| **Content Security Policy compliance** | Inline handlers were moved to JS listeners so the app runs under a strict `script-src` policy. User-entered labels are HTML-escaped. |
| **Accessibility** | Semantic controls, labelled buttons, and keyboard-reachable interactions. |

## Tech stack

HTML · CSS · JavaScript (ES modules) · Web Audio API · Service Worker · Web App Manifest · Notifications API · LocalStorage · Node test runner · GitHub Actions · GitHub Pages

## Project structure

```
src/
  app.js            entry point and tab routing
  chain.js          multi-stage routine engine and UI
  focus.js          Focus Room, streaks, and heatmap
  persistence.js    validated localStorage layer, backup and restore
  soundscape.js     procedural ambient audio (Web Audio API)
  notifications.js  stage and session-end alerts
  settings.js       preferences and stored-data view
  ui.js, utils.js, tokens.js, icons.js, audio.js, backup.js, data.js
sw.js               offline cache
test/               unit tests (node:test)
```

## Running locally

Native ES modules need an HTTP origin (browsers block `type="module"` over `file://`):

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Tests

No dependencies to install. Requires Node 20+:

```bash
npm test
```

The tests cover time formatting, buffer insertion, HTML escaping, chain validation against tampered storage, streak calculation, and the backup/restore round trip. CI runs them on every push.

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## License

[MIT](LICENSE) © AugmentChris
