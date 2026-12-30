# SplitPass roadmap

Updated 2026-12-30 · 1.4.28, Expo SDK 58, browser extension 0.1.1.

This is the task pool. [SPEC.md](SPEC.md) owns current state, contracts, operations and the design system;
[CHANGELOG.md](CHANGELOG.md) records what each version shipped; [AGENTS.md](AGENTS.md) defines how work is done.

## How this file works

Every task is one entry that a single commit can finish, with fixed fields (decisions only need their question):

- **ID** — stable, never reused. Keep an existing ID when SPEC or the changelog cites it.
- **type** — `bug`, `feature`, `chore`, `ui` (a visual change whose board is in `design/proposals.html`), `verify`
  (evidence from a real device or browser), `deploy` (build, submission or publish outside the repository) or
  `decision`.
- **owner** — `agent` (finished in the repository and proved with tests) or `creator` (@soyjavi: a device, a native
  build, a store account, credentials or a product choice).
- **priority** — `high`, `normal` or `low`. Within a lane, order is priority, then position.
- **depends** — IDs that must finish first.
- **accept** — what proves it done. Agent tasks need evidence a test or command can show.

Lanes: **Queue** (approved agent tasks, in order; only the creator moves a task here, except a bug the creator
reports, which enters at the top), **In progress** (at most one), **Needs creator** (`verify`, `deploy` and `decision`
tasks, and agent work waiting on one of them), **Proposed** (not approved, never worked on). When a task ships, delete
it and record it in the changelog and in the SPEC section it changes.

A purely visual idea is not filed here: it is a board in `design/proposals.html` until the creator approves it, and
then it is one Queue line of type `ui` with the board's ID, whose accept is "the board". When a task mixes logic and a
screen, the screen is the board `UI-<TASKID>` and the logic stays under its own ID with the line "the interface follows
board UI-<TASKID>" in its accept; a board ID never equals a non-`ui` task ID. `node design/build.mjs --check` verifies
that every `ui` task has its board.

## Queue

_None._

## In progress

_None._

## Needs creator

### Devices and stores

- **VERIFY-SMOKE-SDK58** — The app on real devices after the SDK 58 upgrade
  `verify · creator · high`
  accept: fresh Android and iOS release builds pass the mobile flows in SPEC 11 with test data. Check the launch
  image, back navigation and modal dismissal. On Android, update a compatibly signed 1.4.1 installation in place
  and verify that the vault unlocks with its test entries intact. Check legacy vault migration, biometrics, QR scan
  and sharing, backup export and import, foreground reminders and auto-lock after backgrounding. Record failures as bugs.
- **VERIFY-NFC-SDK58** — NFC write, read and delete on hardware
  `verify · creator · normal`
  accept: an NFC tag is written from the Viewer, read in the Scanner and deleted on an Android and an iOS device with
  `react-native-nfc-manager` as installed.
- **DEPLOY-STORE-1.4.15** — Store assets and submission for the current version
  `deploy · creator · normal`
  accept: `store-assets/app-store/` holds screenshots for the version being submitted (today only `1.4.14`), or the
  creator confirms `1.4.14` still applies; the build is submitted to both stores.

- **DEPLOY-SITE** — Publish the product site at splitpass.satoshi-ltd.com
  `deploy · creator · normal`
  accept: a Cloudflare Pages project for `splitpass.satoshi-ltd.com` exists with Git auto-deploys disabled; the repository
  has secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` and variable `CLOUDFLARE_PAGES_PROJECT_NAME` (plus
  `PLAY_STORE_URL` once the Google Play listing exists; the App Store link is built in); a manual run of `publish-site` serves the page; the
  creator confirms the repository link on the page matches whether the repository is public.

- **VERIFY-ONBOARDING-CROP** — Onboarding image on short phones
  `verify · creator · low`
  accept: on a short Android and iPhone the first three onboarding slides keep the image below the safe area with
  three-line copy; the image is sized at `slideSize * 1.2` in `Onboarding.jsx`. A failure becomes a `bug` task.

### Browser extension

- **VERIFY-EXT-CAMERA** — Camera permission flow in each browser
  `verify · creator · normal`
  accept: in Chrome and Brave the popup requests the camera, offers `Try again` after a dismissed dialog and
  `Fix camera permission` after a second failure, and `camera-access.html` closes itself once access is granted; the
  Safari conversion is checked the same way or its gap is recorded.
- **DEPLOY-EXT-STORES** — Publish the extension
  `decision · creator · low`
  accept: a decision on Chrome Web Store and Safari distribution (today it loads unpacked); each approved channel
  becomes a `deploy` task.

## Proposed

- **EXT-SENDER-DOMAIN** — Bind content-script vault requests to their sender's site
  `bug · agent · high`
  accept: `browser-extension/background.js` derives the allowed domain from the browser-provided sender URL for
  content-script requests instead of trusting `message.domain`; reveal, touch, remove and retention operations also
  require the entry to belong to that domain. Today only `sender.id` is checked and entry operations accept any ID.
  Tests in `browser-extension/tests/` reject a different domain, a forged domain, a missing or unsupported sender URL
  and a foreign entry ID; same-domain and trusted extension-page flows still work. Keep `normalizeDomain` unchanged.
- **BACKUP-SAFE-ERRORS** — Keep imported file contents out of error notifications
  `bug · agent · high`
  accept: `BackupService.js` maps parse, filesystem and export failures to fixed localised errors instead of appending
  `error.message`; Settings and Unlock never display imported text or paths. Tests inject parser and filesystem errors
  containing synthetic secret markers and assert no marker reaches the thrown error or notification; cached files
  are still cleaned up, and a cleanup failure cannot replace the safe error with a raw exception.
- **BACKUP-VALIDATE-BEFORE-REPLACE** — Reject malformed records before replacing the vault
  `bug · agent · high · depends: COMPAT-GOLDEN-FIXTURES`
  accept: validate legacy and decrypted backup records before `importBackup` changes biometrics, storage or settings.
  `StorageService.normalizeData` currently checks the collection shape but not its records. Tests cover null records,
  invalid field types, unsupported payloads and malformed settings, leaving the existing vault and biometric state
  intact on rejection. All golden backups still import; validation never logs record contents or silently drops them.
- **COMPAT-GOLDEN-FIXTURES** — Freeze what earlier versions wrote
  `chore · agent · high`
  accept: committed fixtures decrypt with a known passphrase in tests: a `v1`, a `v2` and a `v3` store envelope and a
  backup archive of each kind, plus one QR / NFC payload of every type earlier versions produced (`1`–`9`, `A`, `S`,
  `T`, `U`, and the `B` username envelope); each decodes to its known secret. The fixtures are never regenerated,
  and a change that breaks one fails the suite. No production code changes.
- **RISK-EXACT-PASSWORD-KEYS** — Compare repeated passwords without trimming or object-key collisions
  `bug · agent · normal`
  accept: `src/modules/secretRisk.js` uses exact decoded passwords as Map keys instead of trimmed strings on a plain
  object. Tests cover `constructor`, `__proto__`, `toString`, whitespace-only passwords and values differing only in
  leading or trailing spaces; identical passwords are flagged and distinct passwords remain distinct. No secret
  value enters logs, errors or persisted analysis.
- **A11Y-SECRET-ACTIONS** — Name icon-only secret controls for assistive technology
  `feature · agent · normal`
  accept: Home's search-clear control, SecretItem's overflow action and Viewer's overflow, copy and reveal controls
  expose localised accessibility labels, button roles and relevant disabled or expanded state without speaking a
  secret value. Component tests verify the rendered accessibility props and secret-free labels. Real VoiceOver and
  TalkBack verification is a separate creator task after implementation; preserve the current visual layout.
- **VIEWER-QR-EXPOSURE** — Decide whether opening a secret should immediately expose its QR
  `decision · creator · normal`
  accept: choose between the current immediate QR display and a separate explicit reveal for whole-secret QRs.
  `Viewer.jsx` masks footer text but mounts `qrValues` immediately for ordinary passwords, cards, seeds and TOTP;
  the QR transports the secret even while the footer looks hidden. Define background and navigation re-hiding,
  sharing and shard behaviour before queueing implementation; preserve all payload formats. Any new interface
  needs its own board after this product decision.

- **UNLOCK-FORMAT-WIPE** — An unreadable vault envelope wipes the app without a backup prompt
  `decision · creator · normal`
  accept: a decision on whether `ERR_PERSISTENCE_FORMAT` (`src/screens/Unlock/Unlock.helpers.js`) keeps wiping all
  data at once or first offers a backup import; the three-wrong-passphrases wipe is recorded in SPEC 4 either way;
  the interface follows board UI-UNLOCK-FORMAT-WIPE.
- **STATE-STALE-REDUCERS** — Reducers overwrite each other with a stale snapshot
  `bug · agent · normal`
  accept: `src/contexts/reducers/*` update through the previous state, and a test running two reducers back to back
  keeps both updates.
- **GENERATOR-NO-FALLBACK** — The password generator never falls back to `Math.random`
  `bug · agent · normal`
  accept: `src/modules/passwordGenerator.js` uses a cryptographic source available on Hermes or fails visibly; a test
  proves no path reaches `Math.random`.
- **NFC-PIPE-FIELDS** — A `|` in a name or username corrupts NFC records
  `bug · agent · normal`
  accept: NFC records round-trip names and usernames containing `|`, with the existing record format still readable.
- **EXT-CLIPBOARD-CLEAR** — The extension clears copied secrets
  `feature · agent · normal`
  accept: a password copied from the popup is cleared from the clipboard after the app's timeout when unchanged; a
  test in `browser-extension/tests/`.
- **DEPS-DECLARE** — Review unused Expo modules
  `chore · agent · normal`
  accept: `expo-blur`, `expo-haptics` and `expo-linking` are removed or used. `npx expo-doctor` is clean.
- **STYLE-NO-EXTENDED** — Retire `react-native-extended-stylesheet`
  `chore · agent · low`
  accept: no import of `react-native-extended-stylesheet` remains; styles read `src/theme/theme.js` and
  `src/theme/palette.js`; light and dark render as before (tokens compared in a test); the dependency is removed.
- **ARGON2-OWNERSHIP** — Native Argon2 or a repo-owned implementation
  `decision · creator · low`
  accept: a decision on keeping `react-native-argon2` with `patches/react-native-argon2+4.0.0.patch` or replacing it;
  an approved replacement becomes agent tasks that keep `v3` envelopes decryptable.
- **EXT-PAYLOAD-TYPES** — Shards, cards and seed phrases in the extension
  `decision · creator · low`
  accept: a decision on which of the three types the extension may hold and how they are displayed; each approved one
  becomes an agent task with tests.
- **DOCS-FLOW-FOLD** — Fold `FLOW.md` into SPEC
  `chore · agent · low`
  accept: SPEC's screens and flows section carries the navigation and recovery diagrams in English, checked against
  `src/App.Navigator.jsx`, and `FLOW.md` is deleted.
- **DOCS-SUBAGENTS** — Reconcile `.codex/subagents/` with the document set
  `chore · agent · low`
  accept: each subagent file points to the SPEC section it owns instead of restating contracts, and
  `.codex/subagents/release-checklist.md` matches SPEC's operations section.
- **CRYPTO-V3-PARAMS** — Read Argon2 parameters from the `v3` envelope
  `chore · agent · low · depends: COMPAT-GOLDEN-FIXTURES`
  accept: `decryptV3Envelope` (`src/modules/persistenceCrypto.js`) derives the key from the envelope's stored `k`
  parameters instead of constants, so a later change to the defaults cannot lock out existing vaults and backups; the
  `v3` fixtures still decrypt unchanged, and a test decrypts an envelope written with non-default parameters. QR and
  NFC payloads are not touched.
- **STORAGE-SINGLE-DERIVATION** — One key derivation per vault write
  `chore · agent · low`
  accept: `StorageService.persistCurrentData` no longer runs a second Argon2id derivation to verify what it just
  wrote, or a test shows the verification reuses the derived key; `v3` files stay byte-compatible.
- **NFC-TAG-TYPES** — Android NFC assumes NTAG215
  `chore · agent · low`
  accept: `src/services/NFCService.js` reads the tag's capacity instead of hard-coding NTAG215 and refuses a payload
  that does not fit with a clear error.
- **DEAD-CODE-SWEEP** — Delete what nothing reaches
  `chore · agent · low`
  accept: `src/services/QRService.js`, `src/modules/verboseDate.js`, `src/modules/pinToMnemonic.js`, `src/mocks/` and
  the unused `menu` route are deleted, or their use is shown; the Canela font loads only if a style references it.
- **RELEASE-AAB** — Play Store needs an app bundle
  `chore · agent · low`
  accept: `eas.json` has a production profile that builds an AAB and a `submit.production` entry, next to the APK
  profile `yarn build:prod` uses; `scripts/__tests__/android-build.test.js` still passes.
- **STORE-ASSETS-README** — Store asset notes name the current version
  `chore · agent · low`
  accept: `store-assets/app-store/1.4.14/README.md` states the version it applies to and the 1.4.15 decision from
  DEPLOY-STORE-1.4.15 is recorded.
- **UI-TOKEN-LITERALS** — Screens read colours and sizes from the theme
  `chore · agent · low`
  accept: the scanner header in `src/App.Navigator.jsx`, the passcode grounds in `SecretFooterContent` and the
  `fontSize: 16` in Home, Unlock and Create use theme tokens, and the Passwords metric size joins the type scale; a
  test greps the screens for literal colours.
- **EXT-SECURE-QR-OVERLAY** — The scanner overlay reads "Starting camera" while the passcode is requested
  `bug · agent · low`
  accept: after a secure QR is detected the popup shows the passcode prompt without the camera-start message; a test
  in `browser-extension/tests/`;
  the interface follows board UI-EXT-SECURE-QR-OVERLAY.
- **EXT-DEAD-CSS** — Delete extension styles no script uses
  `chore · agent · low`
  accept: `.splitpass-inline-button` and `.splitpass-inline-recent-*` are removed from `scanner-ui.css`, and the
  literal `#fff` in `item.css` and `scanner-ui.css` uses `--color-on-accent`.
- **EXT-THEME-SETTING** — An in-extension theme setting
  `decision · creator · low`
  accept: a decision on whether the extension keeps following only the OS (`prefers-color-scheme`) or gains a setting.
- **THEME-UNUSED-TOKENS** — Tokens no component reads
  `chore · agent · low`
  accept: `radiusFull`, `surfaceRaised`, `disabled`, `success`, `info` and their `on*` pairs are used by a component
  or removed from `src/theme/palette.js`, and `design/index.html` follows after `yarn design`.
- **UI-DISABLED-BUTTON-CONTRAST** — Disabled outlined and secondary buttons fall just under AA
  `chore · agent · low`
  accept: the label of a disabled outlined or secondary `Button` meets 4.5:1 against its fill in both themes
  (`textSecondary` on `border` is 4.36:1 in light today); a test over the palette.
