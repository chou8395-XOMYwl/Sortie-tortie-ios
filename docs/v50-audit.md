# v5.0 validation

- Full 800-level engine audit, two seeds each: 1,600 solutions and 272,970 legal moves passed.
- 42 regression tests and two victory/pet boundary tests passed.
- Browser: 40 map layouts, 3,200 avatar positions and 12 celebration cases passed.
- Mobile geometry: 13 representative levels (including 176 and 800), four viewport sizes, 52 cases, zero failures. Safe-area simulation and no page overflow.
- Pet details opened from the map; victory pet progress and navigation visually checked.
- Fixed audit race: wait for the level landing to render after hash changes before checking the locked button.
- Actual iOS hardware audio and touch were not tested in this update.
- Original SVG assets retained and brightened; no proprietary artwork introduced.
