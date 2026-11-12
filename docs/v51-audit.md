# v5.1 — Early mechanisms, lively music, your buddy

Early campaign levels 3–36 now mix conveyors (horizontal, vertical, center and mixed), covered goods that can be peeked at, and bonus shelves. Level 3 starts with one steady horizontal lane. Speeds increase by eight-level cycles, with reversals and match flips introduced later. Geometry and match legality stay shared with the existing campaign. Levels 1–2 retain their stocked sorting introduction.

The 17 original scores were re-rendered at 110–150 BPM with additional bass pulses and offbeat accompaniment. Procedural fallback uses the same arrangement changes. Versioned music URLs avoid stale cached audio.

Tortie can be renamed (24 characters), recolored (four shells, three skin palettes), accessorized (flower/bow/crown/none) and decorated (classic/star/heart). Draft changes preview before saving; Cancel leaves the saved profile intact. The profile is sanitized and saved in the existing local save. Shared SVG rendering applies it to map and victory avatars. Access from map or Pause.

Validation:
- 800 levels, two seeds: 1,600 certified solutions / 272,970 legal moves passed.
- 46 regression tests: 45 initially passed; the media URL assertion was updated for the intentional cache version. All four media tests then passed.
- 60 rendering cases: 15 levels including new early patterns, level 176 and 800 at four sizes, zero layout failures.
- Browser confirmed rename/style persisted through reload and appeared in victory accessible label; mobile customization inspected visually.
- Browser media playback verified with the new versioned local track. Actual iPhone hardware playback was not tested.
