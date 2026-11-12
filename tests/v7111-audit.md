# Focused maintenance audit — 7.11.1

Baseline full test run: 144 tests, 133 passed, 11 failed. Failures preserved, not hidden: v44 constraints/rules assume removed mystery pockets, older starting inventory, lock, shuffle, calm timer and undo semantics; v49 assumes every shelf including the deliberate empty resting nook starts filled; v54 expects hidden single-item pockets and the old artwork renderer; v60 expects the former 3-second bridge toll (engine now uses 1); native test requires the absent generated native-web bundle. Native readiness is not certified.

Passing coverage includes all 800 current campaign completion routes at one second per move, hard deadlines, save restoration, drag cancellation/returns, progression, character/rescue identities, audio interruption handling, 100 animal calls and ten track hashes.

Maintenance: correct version/update reporting; prevent update reload when saving fails; show a single storage-failure notice until persistence recovers; export current earned progress from memory even when local storage fails; dispatch portrait transitions only when state changes. Save schema/key and level balance unchanged. Targeted regression tests cover save failure/recovery and current/new/malformed update responses. Prior release phone layout browser QA retained; no repeated visual changes or physical-device certification.
