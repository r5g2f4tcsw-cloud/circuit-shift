# Circuit Shift Ver.0.7 — Product Design & UX

## Release changes
- Compact game HUD, top undo/reset/hint/next controls, adaptive square board, short rules and symbols below it. Detailed guide and settings open on demand. Endless mode selector is now a compact select. Version is in Settings. Removed prototype and time-limit advertising text; no time limit was added.
- Home menu layout simplified. Japanese/English switch with device-language default. Translation dictionary is in `ux.js`; proofreading and full localization coverage remain release tasks.
- Optional enhanced identification: B endpoints become squares, B wires dashed, A/B labels retained, fault outline. Does not guarantee formal color-vision accessibility compliance.
- Per-mode first-visit guide/skip; guide shows an actual next-move hint on the existing puzzle. Not a separate mandatory tutorial campaign.
- Local JSON backup export and restore. Validates records, board history, settings and known keys; confirms replacement, attempts rollback on storage write failure. Restore replaces current data, so export current progress first. No cloud sync or account registration.

## Compatibility
`engine.js`, `stages.js`, and `rewards.js` are byte-identical to v0.6. All original save keys retained. New UX key `circuit-shift-ux-v1` and language key `circuit-shift-language-v1`. Fixed stage IDs, daily date keys, and reward IDs unchanged. PWA cache revision 0.7 includes `ux.js`. No new dependencies.

## Publish
Create `development/v0.7` from main. Upload the contents of this directory (not the directory itself), including `ux.js` and `.nojekyll` if possible. Commit to development/v0.7, review PR into main, merge. Confirm Pages deployment, then open the same URL. Never delete the installed PWA or clear Safari data just to update.

## Tests performed
- `node tests/engine.test.cjs`: 2,000 generated puzzles; `node tests/campaign.test.cjs`: 400 fixed puzzles; `node tests/rewards.test.cjs`: 360 daily puzzles (120 days).
- Campaign and rewards browser suites passed after UI adaptation (Chromium injected HTML and mocked localStorage); final minor heading/home layout changes are covered by targeted UX smoke test where applicable. Legacy browser-test.py suite did not complete within execution limit; do not treat it as passed.
- `python tests/ux-browser.py`: fixed MASTER portrait 375×667, 390×844, 393×852, 402×874, 430×932, 440×956, 320×750; legend and board fit without document scroll in tested configurations. Guided hint, language switch, enhanced identification, backup serialization, invalid-file rejection, mock storage restoration passed. File download/reload boundary mocked due to environment limitations. Browser screenshots are not iPhone screenshots.
- Actual PWA update/offline reload, iPhone safe area/large text/landscape, actual iOS JSON download/import, full localization and accessibility QA, actual performance benchmarking remain unverified. Small screens may scroll rather than make tiles unusably small.

## Device acceptance
Confirm Settings shows VER 0.7. Check fixed/endless/daily and especially MASTER/CAPACITY on iPhone; rules and symbols should fit without scroll on ordinary portrait screens. Verify prior records, gestures, settings, English, enhanced identification, guide/skip, export and restore with disposable test data, offline launch. Keep an exported backup before any restore.
