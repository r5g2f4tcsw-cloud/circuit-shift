# Circuit Shift development instructions
- Current baseline: 0.5 Progression Update. Keep main stable; work on a feature branch and review before merging.
- Preserve all eight modes, touch gestures, hints, undo, reset, accessibility, and optional audio/motion. No time or life limits. All puzzles must be solvable without purchases.
- Never regenerate or reorder the published fixed catalog (`stages.js`). Stage IDs are persistent. If generation logic changes, retain v1 generation compatibility or freeze the original boards explicitly. Do not claim exact optimal moves for slide modes.
- Keep the legacy localStorage key `circuit-shift-0.3-save-v1` and prefs key `circuit-shift-effects-v1`; progression is `circuit-shift-0.5-progress-v1`. Migrate before changing schemas. Do not delete user data.
- Update PWA service worker cache version and complete precache list whenever changing release files; use relative paths for GitHub Pages.
- Run `node tests/engine.test.cjs`, `node tests/campaign.test.cjs`, `python tests/campaign-browser.py`, and `python tests/browser-test.py`. Record actual results and limitations. iPhone / offline update must be verified on real device before declaring release complete.
- Keep README current; separate exact test results from subjective difficulty assessments. Do not add tracking, network dependencies, ads or purchases without explicit approval.
