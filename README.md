# Circuit Shift Ver.0.7.1 — Gameplay & Onboarding

## Changes
- Clear panel: prominent Next button for campaign, daily and endless; last fixed stage goes to selection, third daily returns to daily list. Retry and selection remain available.
- All eight fixed stage 01 boards now use automatic step-by-step hints until the actual engine reports a win. Correct rotation/switch/swipe is required; other actions are ignored, without penalty. Undo/reset/resume recalculate the hint. Replay stage 01 to revisit the guide. Stage 02 onward is normal play. Seven existing stage 01 boards are retained, so the MASTER solution does not necessarily require every kind of move.
- Remove backup export/import UI and implementation; ordinary local save remains. No account or cloud backup.
- Replace all 50 CAPACITY campaign boards and endless generation. v2 has two or three separate backbones and shared load devices; orient each device and align S branches to keep each source within capacity. Board sizes 3–5, 2–3 sources, 2–8 devices, 3–19 exact target taps across campaign. 44/50 have a unique feasible load assignment; six have 2–3 assignments. The topology uses a family of backbone layouts (rotated/reflected, different loads/branches), not arbitrary circuit graphs. Human difficulty has not yet been evaluated.
- 350 non-CAPACITY fixed boards are unchanged. Legacy CAPACITY generator retained internally only for old daily compatibility and regression tests. Daily v2 for CAPACITY begins 2026-12-10 JST; prior dates retain old generation. Other daily modes unchanged.
- Preserve one-screen portrait layout, Japanese/English, enhanced identification, settings, six themes, 30 achievements, PWA cache version 0.7.1.

## Save migration
On first launch, remove only obsolete CAPACITY fixed records and current CAPACITY fixed/endless slots, and reset a CAPACITY resume pointer to fixed 01. Record `capacityRevision:2` to avoid resetting later progress. Other fixed/endless/daily records and settings remain. Earned achievements and all themes eligible before migration are preserved (persistent `themeEarned`); total stars/cleared count can decrease. No JSON export/import. Clearing device storage can erase saves. Do not delete the PWA to update.

## Test results (this build)
- `node tests/engine.test.cjs`: legacy engine 2,000 generated puzzles, random operations/undo, directed/short checks and 20 brute-force comparisons.
- `node tests/campaign.test.cjs`: 400/400 fixed boards solvable, deterministic, no initial-board duplicates under rotation/reflection per mode. Exact targets on 300; 100 slide boards reference targets.
- `node tests/rewards.test.cjs`: 360/360 daily puzzles over 120 days; deterministic, JST boundary, rewards metadata.
- `BASELINE_DIR=/path/to/v07 node tests/capacity.test.cjs`: 50 fixed and 300 generated CAPACITY v2 boards solved, 350 other boards and all three 2026-12-09 daily boards identical to v0.7. Without BASELINE_DIR it skips baseline comparison. Test results JSON included.
- `python tests/ux-browser.py`: Chromium portrait, simulated local storage. All 8 guided stages cleared and next button tapped; wrong tap ignored, touch swipe in SHIFT/MASTER; stage 02 unguided; CAPACITY 50 solved and returns to selection; daily/endless popup next; migration, reward/theme preservation and idempotence, English guide, backup controls absent, no uncaught JS errors. CAPACITY 01 and MASTER 01 fit with legend at all 7 tested sizes; CAPACITY 50 at three tested sizes.
- Legacy comprehensive campaign-browser.py, rewards-browser.py and browser-test.py are retained for additional verification; not rerun in this build. Actual iPhone/PWA update, offline restart, safe areas, audio/haptics, human difficulty and full language/accessibility QA remain unverified. Browser screenshots are not real iPhone screenshots.

## Publish
Create `development/v0.7.1` from main. Verify branch name before upload. Upload the directory contents, not the folder itself; new `capacity.js` is required. Include all scripts, manifest, icons, README, AGENTS, tests and `.nojekyll` if available. Commit, review PR to main, merge, confirm Pages deployment. Use the same URL and home screen icon. Settings shows VER 0.7.1. If old version is cached, use update or close/reopen; never clear storage for routine update.
