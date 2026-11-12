# Sortie-Tortie v7.11.0

Cute vowel-shaped animal calls (including oink, ribbit and buzz), ten original 32-bar stereo habitat scores, larger uniform phone icons, compact headers and locked delivery nooks, full-height safe-area-aware playfield, hidden scrollbars, and portrait handling. Native iOS orientation configuration is portrait-only. Supported browsers use orientation lock; iPhone Safari uses a rotate-back overlay that pauses clock and conveyors. Existing save key and schema retained. No changes to animal artwork, levels or progression.

Music source: tools/render_habitat_score.py. Track titles and checksums: music/score-notes.json. Calls are original synthesized cartoon voices, not recordings. Browser and automated QA are documented in the source tests. Physical iPhone audio interruption and native builds have not been verified for this release.

Verified: 17 audio tests pass (100 unique resident calls, voice phrases, mute/concurrency, interrupted-context recovery, playback, track hashes). All ten stereo MP3s decode. Browser phone frames: 390×844 and 375×667 level 5 fit with page size exactly viewport size and board bottom 3px above viewport bottom; uniform icons 43px and 40px. Levels 176 and 800 also fit 390×844 without page overflow or runtime errors. Landscape rotate-back overlay appears. Actual bee match cleared 90→87; habitat-0 playback advanced with correct 87.27s duration. Physical touchscreen dragging and device lock/resume remain device-test limitations.

Maintenance v7.11.1: fixed version reporting, save failure notification/reload guard, live-state backup export, and redundant orientation events. Full baseline suite: 133/144 pass; 11 historical/native exceptions documented in source tests/v7111-audit.md.
