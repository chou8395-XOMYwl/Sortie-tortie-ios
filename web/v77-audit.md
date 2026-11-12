# Sortie-Tortie v7.7.0 — final web preview audit

Audit date: November 10, 2026. Source: v7.6.0; existing live website unchanged.

## Changes made after auditing v7.6.0

- **Less repetitive victories:** ordinary campaign-level completions now show Tortie's victory, stars, timing and the existing single rescue progress summary. The extra illustrated `victoryMoments` block is reserved for every eighth-level animal rescue milestone. No changes to win determination, unlock logic or saved progress data.
- **Cohesive game text:** revised help text to speak about animals, clearings, and optional deliveries instead of products, warehouse stock and dispatch medals. The rules themselves are unchanged.
- **Cleaner pause menu:** moved sound-test/restart-effect controls into an accessible `<details>` disclosure labeled Sound troubleshooting. Buttons and original handlers remain available.
- **Branding:** updated iOS theme color to the soft-sage palette, aligned the small header tagline and renamed the public footer link to match what the downloads page actually offers.
- Cache-busting, manifest and package version updated to `7.7.0`.

## Checks performed

- All JavaScript files passed `node --check`.
- `node --test tests/v44-audit.cjs`: **800/800 campaign levels; 1,600 certified solution replays; 287,463 legal moves — PASS.**
- Targeted test run covering engine, dragging, audio, campaign progression, expedition objectives, rescue artwork, map art, saved progress, audio resumption, typography and release integration: **83/83 tests passed** (12 test files).
- Browser interaction audit: full bundled browser game loaded, opening scene skipped, maps and journal opened, level entered, puzzle controls interacted with, results layout checked at 320, 375, 390, 430 and 768px widths. No document-level horizontal overflow or unexpectedly visible `[hidden]` elements were found in the sampled pages.
- **Real level win validation:** Level 1 was played to completion using the actual in-game hint and move buttons (25 moves). The result dialog displayed a three-star score, unlocked Level 2 and correctly hid the campaign score line. Previous v7.6.0 screenshots showing “0 points” had used artificially populated result markup rather than an actual game win; that was a **test-fixture false positive**, not a production defect.
- Final packaging verification: release manifest SHA-256 assets match files shipped, deployment ZIP contains no private source/test/native archives.

## Known limitations and exceptions

1. The old `tests/v44-rules.test.cjs` still includes assumptions superseded by current campaign rules; historical failures were documented in v7.6.0. It was **not** modified or silently removed. Current engine and campaign tests pass.
2. `tests/v53-native.test.cjs` expects the former native-web bundle and older 17-track music layout; no signed or physically tested iOS build exists in this environment.
3. Automated Chromium checks do not substitute for real-device iPhone Safari checks, live audio listening (including backgrounding), VoiceOver/Dynamic Type, native haptics or a human review of art, music and difficulty. The web preview must still be tested after hosting.
4. Preserve the existing site origin for browser localStorage saves and back up the currently live game before production replacement.

## Release recommendation

**Approved for controlled web preview / staging**, not a verified App Store submission and not an instruction to overwrite the current public game. Production publication remains subject to owner approval and post-deployment smoke tests.
