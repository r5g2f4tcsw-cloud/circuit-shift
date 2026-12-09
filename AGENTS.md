# Circuit Shift development instructions
- Baseline 0.7 Product Design & UX. Keep main stable; work on a feature branch and review before merge.
- Preserve eight modes, tap/swipe, hints, undo, reset, optional sound/motion, and offline play. Frequent controls must remain above the board. No life/time limits, mandatory ads, purchases, or external tracking.
- Never regenerate or reorder the published fixed catalog (`stages.js`). Stage IDs are persistent. Daily v1 (`rewards.js`) also depends on the unchanged engine and seed rules; freeze or retain v1 compatibility before changing either generator. JST date keys and daily slot IDs are persistent. Do not claim exact optimal moves for slide modes.
- Retain `circuit-shift-0.3-save-v1`, `circuit-shift-effects-v1`, and `circuit-shift-0.5-progress-v1`. Preserve fixed and daily records, endless slots, selected theme, achievement IDs, and stats. Migrate before schema changes. Do not delete user data.
- Update service worker cache version and all precache files on releases; relative paths for GitHub Pages.
- Run engine.test.cjs, campaign.test.cjs, rewards.test.cjs, campaign-browser.py, browser-test.py, and rewards-browser.py in tests/. Record actual results and limitations. iPhone/offline update requires actual device validation before declaring release verified.
- Keep README current. Do not report subjective difficulty as measured. Do not regenerate the fixed catalog to add more levels.

- Preserve the compact one-screen play layout, the `circuit-shift-ux-v1` and `circuit-shift-language-v1` keys, and validated backup format. Run tests/ux-browser.py and verify Japanese/English, enhanced identification, save backup and restore. Never claim device verification from browser mocks.
