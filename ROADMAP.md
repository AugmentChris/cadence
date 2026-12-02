# Roadmap

## Done
- [x] Split the single script into focused ES modules
- [x] Web App Manifest, icons, and an offline service worker (installable PWA)
- [x] JSON export/import backup
- [x] Settings: chime mute, notifications, stored-data view, clear data
- [x] Per-stage and session-end notifications
- [x] Unit tests and CI
- [x] Light theme: follows `prefers-color-scheme` by default, with a System / Dark / Light override in Settings

## Next
- [ ] **iOS app via Capacitor** — Apple rejects plain WebView wrappers (guideline 4.2), and a backgrounded iOS app can't run JS timers. A native local-notifications plugin would schedule stage alerts in advance.
- [ ] Browser tests (Playwright) for the chain and Focus Room flows
- [ ] Shareable routine templates (export a single chain as a link or file)
