import { L, btn, esc, extensionFigure, ic, lightSpec, note, s, scanCrop, spec, t } from './draw.mjs';

const permissionCard = ({ title, caption, button }) =>
  scanCrop(`<div class="m-scan-permission"><div class="m-scan-permission-body">${t(title, 'm-b m-l m-c-scrim')}${t(caption, 'm-s m-c-scrim')}${button}</div></div>`);

const [blockedTitle, ...blockedRest] = L.SCANNER_QR_PERMISSION_DENIED.split('. ');
const blockedCaption = blockedRest.join('. ');

const securePopup = extensionFigure('Secure QR · passcode');
const OVERLAY = '<div class="splitpass-empty">';
if (!securePopup.includes(OVERLAY)) throw new Error('the "Secure QR · passcode" popup no longer carries the camera overlay');

const onAccentRow = (label, inner, cls = '') =>
  `<div class="kit-ext-scope ${cls}"><p class="kit-board-label">${esc(label)}</p>${inner}</div>`;

const extensionButton = '<button class="splitpass-button splitpass-button-primary" type="button">Create vault</button>';

const strengthRow = (label, icon) =>
  `<div class="m-row m-ai-c m-jc-sb m-pb-xs"><div class="m-back">${ic('chevron-left', 'l')}</div><div class="m-row m-ai-c m-gap-xs">${label}${icon}</div></div>`;

const wordmark = (home = false) => home
  ? `<div class="m-t m-xl m-c-acc">${s('split/', 'm-sb')}${s('Pass', 'm-b')}</div>`
  : `<div class="m-t m-logo">split${s('/', 'm-c-acc')}Pass</div>`;

const backupRow = (label, icon, caption = '') =>
  `<div class="m-setting"><div class="m-setting-left"><div class="m-setting-thumb">${ic(icon)}</div><div class="m-setting-body">${t(label, 'm-sb')}${caption ? t(caption, 'm-s m-c-sec') : ''}</div></div>${ic('chevron-right', 's')}</div>`;

const recoveryCopy = () => `${t(L.ONBOARDING_3_TITLE, 'm-b m-xl m-c-acc')}${t(L.ONBOARDING_3_MESSAGE, 'm-b m-l m-c-sec')}${t(L.ONBOARDING_3_DETAIL, 'm-s m-c-sec')}`;

export const REVIEW = [
  {
    id: 'UI-BRAND-WORDMARK',
    area: 'Brand · Home',
    title: 'Let the slash carry the brand colour everywhere',
    why: 'Home.jsx draws the whole wordmark in accent and mixes semibold with bold; Logo.jsx uses Doto Black with only the slash in accent. Reusing the existing Logo makes the vault feel like the same product as sign-in, with readable letterforms on the light background. This is a consolidation of the existing identity, not a new name or palette.',
    accept: 'Home uses the existing compact Logo component; only the slash carries accent, with the component’s existing type metrics. The summary, search and navigation keep their behaviour. Refresh the Home view in the kit and verify both themes.',
    now: spec(wordmark(true)),
    proposed: spec(wordmark()),
  },
  {
    id: 'UI-VIEWER-RISK-WRAP',
    area: 'Viewer · warning hierarchy',
    title: 'Give a security warning room to finish its sentence',
    why: 'Viewer.jsx limits riskNoticeText to one line with tail ellipsis. A narrow screen or enlarged text can hide the instruction after the risk. Use the existing warning tone and a quiet bordered block; keep the complete localised sentence visible without competing with the secret name.',
    accept: 'Viewer renders the full risk message without numberOfLines or ellipsis, using a token-styled warning block. Check combined and single risks in both themes, at a narrow width and enlarged text; risk calculation and menu actions stay unchanged.',
    now: spec(t(L.RISK_MESSAGE_COMBINED, 'm-sb m-s m-c-wrn kit-risk-clipped'), 'kit-risk-sample'),
    proposed: spec(`<div class="m-warn">${t(L.RISK_MESSAGE_COMBINED, 'm-sb m-s m-c-wrn')}</div>`, 'kit-risk-sample'),
  },
  {
    id: 'UI-BACKUP-ROW-COPY',
    area: 'Settings · backup discovery',
    title: 'Name the backup before asking someone to export or import it',
    why: 'Settings.constants.js labels the backup rows only Export and Import. The dictionary already has explicit backup titles and explanatory subtitles used elsewhere. Reuse them in the same rows so the object and encryption expectations are visible before navigation; no new setting or workflow is needed.',
    accept: 'The two Settings rows use EXPORT_BACKUP_TITLE and IMPORT_BACKUP with their existing subtitles, wrapping at narrow widths. Keep the current callbacks, order and icons; dictionary-backed drawings and the Settings view match the implementation.',
    now: spec(`${backupRow(L.EXPORT, 'file-download')}${backupRow(L.IMPORT, 'file-upload')}`),
    proposed: spec(`${backupRow(L.EXPORT_BACKUP_TITLE, 'file-download', L.EXPORT_BACKUP_SUBTITLE)}${backupRow(L.IMPORT_BACKUP, 'file-upload', L.IMPORT_BACKUP_SUBTITLE)}`),
  },
  {
    id: 'UI-RECOVERY-DIAGRAM',
    area: 'Brand · onboarding slide 3',
    title: 'Make the two-of-three promise visible in the illustration',
    why: 'Onboarding.constants.js uses alice-bob.png for the recovery slide. The copy explains the threshold but the character illustration does not show three separate shares. Explore a square, flat Doto diagram: two selected pieces, one inactive piece, then the recovered-secret symbol. It can become a reusable brand motif if approved; the slash wordmark and audited palette remain intact.',
    accept: 'Replace only the third slide illustration with a non-interactive two-of-three diagram, using theme tokens and the existing EN copy. Numbers identify pieces, not percentages of secret content. No usable QR, sample seed or real secret appears. Keep all four slides and verify the diagram fits short phones in both themes.',
    now: spec(`<img class="kit-recovery-image" src="../assets/images/alice-bob.png" alt="">${recoveryCopy()}`),
    proposed: spec(`<div class="kit-recovery-diagram" aria-hidden="true"><div class="kit-recovery-pieces"><div class="kit-recovery-piece kit-recovery-selected">1</div><div class="kit-recovery-piece kit-recovery-selected">2</div><div class="kit-recovery-piece">3</div></div>${ic('chevron-down', 'l')}<div class="kit-recovery-result">${ic('lock-outline', 'l')}</div></div>${recoveryCopy()}`),
  },
  {
    id: 'UI-SCANNER-PERMISSION',
    area: 'Scanner · light theme',
    title: 'A blocked camera says the same sentence twice and hides its button',
    why: `When the camera is blocked, Scanner.qr.js prints "${L.SCANNER_QR_PERMISSION_DENIED}" as the title and again as the caption, and the outlined button has no tone, so its label takes the content colour: dark text on the 0.85 black scrim in the light theme.`,
    accept: 'when the camera is blocked, `Scanner.qr.js` shows a title and a distinct caption, and the outlined button reads on the scrim in the light theme; a test on the copy keys and the button tone.',
    now: permissionCard({ title: L.SCANNER_QR_PERMISSION_DENIED, caption: L.SCANNER_QR_PERMISSION_DENIED, button: btn({ text: L.SCANNER_QR_PERMISSION_SETTINGS, variant: 'outlined', size: 's' }) }),
    proposed: permissionCard({ title: blockedTitle, caption: blockedCaption, button: btn({ text: L.SCANNER_QR_PERMISSION_SETTINGS, variant: 'outlined', size: 's', tone: 'scrim' }) }),
  },
  {
    id: 'UI-EXT-SECURE-QR-OVERLAY',
    area: 'Extension popup',
    title: 'The camera says it is starting while it asks for a passcode',
    why: 'After a secure QR is read the popup stops the camera, which shows the stage overlay, and never resets its text, so "Starting camera" stays on screen above the passcode field. The board draws the recommended variant: the overlay is hidden and the passcode prompt stands alone. The alternative keeps the overlay with its own copy, for example "Secure QR found" and "Enter the passcode to continue."; it costs a new string and says what the prompt below already says.',
    accept: 'after a secure QR is detected the popup shows the passcode prompt and no camera-start message; `EXT-SECURE-QR-OVERLAY` carries the test in `browser-extension/tests/`.',
    now: securePopup,
    proposed: securePopup.replace(OVERLAY, '<div class="splitpass-empty splitpass-hidden">'),
  },
  {
    id: 'UI-UNLOCK-FORMAT-WIPE',
    area: 'Unlock · decision',
    title: 'An unreadable vault is erased before anyone can offer a backup',
    why: 'On ERR_PERSISTENCE_FORMAT the unlock screen erases all local data, resets to onboarding and shows a notification; the third wrong passphrase does the same. This board is a proposal for the creator\'s decision, not a decision: the recommended variant first offers a backup import and erases only on an explicit choice; the alternative keeps wiping at once. The copy on the right is illustrative, and the three-wrong-passphrases wipe is recorded in SPEC either way.',
    accept: 'the creator picks one of the two drawings; if the prompt wins, `UNLOCK-FORMAT-WIPE` becomes an agent task that implements it with tests, and this board is deleted when it ships.',
    proposedLabel: 'Option for the creator',
    now: spec(`${note({ title: L.ERROR, text: L.MASTER_PASSPHRASE_STORAGE_RESET })}${t(L.ONBOARDING_1_TITLE, 'm-b m-xl m-c-acc')}${t(L.ONBOARDING_1_MESSAGE, 'm-b m-l m-c-sec')}<div class="m-onb-foot"><div class="m-pagination"><span class="m-dot is-active"></span><span class="m-dot"></span><span class="m-dot"></span><span class="m-dot"></span></div>${btn({ text: L.NEXT })}</div>`),
    proposed: spec(`<div class="m-hero"><div class="m-t m-logo">split${s('/', 'm-logo m-c-acc')}Pass</div></div><div class="m-warn">${t('Encrypted local data could not be read. Import a backup, or erase this device.', 'm-s m-c-wrn')}</div><div class="m-actions">${btn({ text: L.IMPORT_BACKUP, size: 'l' })}${btn({ text: L.RESET_DATA_ACTION, size: 'l', variant: 'outlined' })}</div>`),
  },
  {
    id: 'EXT-TOKEN-PARITY',
    area: 'Extension · app',
    title: 'The same orange button has white text in the extension and dark text in the app',
    why: 'theme.css sets --color-on-accent to #FFFFFF while onAccent in palette.js is #181310, so a primary button changes its label colour between the app and the extension. Either the extension follows the app or SPEC records the difference as deliberate.',
    accept: "the extension's `--color-on-accent` and `--radius-full` match `onAccent` and `radiusFull` in `src/theme/palette.js`, or SPEC 9 records the difference as deliberate.",
    now: `${onAccentRow('Extension', extensionButton)}${spec(btn({ text: L.START, size: 'l' }))}`,
    proposed: `${onAccentRow('Extension', extensionButton, 'kit-on-accent-app')}${spec(btn({ text: L.START, size: 'l' }))}`,
  },
  {
    id: 'UI-GENERATOR-STRENGTH-CONTRAST',
    area: 'Password generator · light theme',
    title: 'The password strength label is unreadable in the light theme',
    why: 'The generator header draws the strength label and its shield in the accent colour, 2.93:1 against the light background, and only the colour tells weak from strong. The board draws the label in the content colour and keeps the accent for the shield of a strong password; the exact tones are illustrative.',
    accept: 'the strength label of the generator (`src/screens/Passwords`) meets 4.5:1 against the background in both themes (accent on background is 2.93:1 in light today), and weak and strong differ by more than colour; a test on the tone and the label.',
    now: lightSpec(`${strengthRow(t(L.PASSWORD_STRENGTH_WEAK, 'm-sb m-s m-c-acc'), ic('shield-check-outline', 's', 'm-c-acc'))}${strengthRow(t(L.PASSWORD_STRENGTH_VERY_STRONG, 'm-sb m-s m-c-acc'), ic('shield-check-outline', 's', 'm-c-acc'))}`),
    proposed: lightSpec(`${strengthRow(t(L.PASSWORD_STRENGTH_WEAK, 'm-sb m-s'), '')}${strengthRow(t(L.PASSWORD_STRENGTH_VERY_STRONG, 'm-sb m-s'), ic('shield-check-outline', 's', 'm-c-acc'))}`),
  },
];
