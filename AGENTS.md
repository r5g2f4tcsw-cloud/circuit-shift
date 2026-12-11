# でんきむすび / Denki Musubi development instructions
- Baseline 0.7.7 Release Candidate. Keep main stable; work on a feature branch and review before merge.
- Preserve eight modes, tap/swipe, hints, undo, reset, optional sound/motion, offline play, one-screen portrait controls and on-demand rules. No life/time limits, purchases or external tracking. No ad gate for puzzle access; mock interstitials at natural breaks only in group B.
- Preserve published fixed boards and stage IDs (including CAPACITY v2). Do not run a catalog regeneration. Legacy engine CAPACITY v1 remains for old daily dates; CAPACITY daily v2 begins 2026-12-10 JST. Do not alter seeds or generator behavior for already published daily dates. Preserve seven other campaign modes and all daily IDs. Do not claim exact optimal moves for slide modes.
- Retain `circuit-shift-0.3-save-v1`, `circuit-shift-effects-v1`, `circuit-shift-0.5-progress-v1`, `circuit-shift-ux-v1`, `circuit-shift-language-v1`. Preserve `capacityRevision`, `themeEarned`, records, earned achievements, settings and slots. CAPACITY migration is one-time only. Do not reintroduce backup export/import without user request.
- Stage 01 in all modes guides each action until actual win; stage 02 onward normal. Clear panel must have direct next action for all play types. Ensure incorrect tutorial action does not mutate the board or count moves.
- Update service worker cache revision and precache list for releases; use relative URLs for Pages. Keep README current. Run engine, campaign, rewards, capacity, UX browser tests and additional legacy browser suites where possible; report actual results and limitations. Human difficulty and iPhone/PWA update require device testing. Never claim browser mocks are device verification.

- Public brand is でんきむすび (Denki Musubi); keep repository path and manifest id/scope unchanged. Japan-first, preserve English. Ten Japanese themes including Washi; retain legacy theme IDs and unlock state. Keep mode names short and preserve English labels.
- Feedback and beta metrics retired; do not reintroduce without user request. Keep normal play statistics. No telemetry network calls.

- Keep the simplified home (3 primary + 3 secondary entries), flat puzzle board, always-visible capacity/fault/guide when relevant, icon+label controls, help overlay and combined Records tabs. Keep app icon unchanged. Preserve A/B group assignment and local mock ad controls. Do not enable real ads or tracking without approval. The next step is external A/B user testing and feedback.

- Preserve the ten base themes and unlock conditions, plus the separate Bamboo bonus and temporary trial data in denki-musubi-ads-v1. Do not mix rewards with stars/achievements. Mock ads only.

- No initial 10-minute interstitial grace. Keep 10 eligible clears, 5-minute interval after the first display, 5 per JST day, 5s mock interstitial, 30s reward. Developer diagnostics are query-gated (`dev=ads`), not authenticated; sandbox state must never alter live storage. Remove the developer entry before production. Preserve save keys and skip ads on failed writes.

- 0.7.7: developer module is loaded only when dev=ads; native asset export excludes PWA registration and dev loader. Preserve malformed existing saves without overwriting; never assume automatic PWA-to-native save migration. See docs/NATIVE-PREP.md and docs/USER-TEST.md.
