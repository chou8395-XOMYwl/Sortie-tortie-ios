# Sortime research checkpoint and next steps

Updated October 30, 2026. Target: the user's Sortime 1.1.8 XAPK, package `com.tapcolor.puzzle.sort.goods.match.triple`. Shelf & Sprout uses independently authored source and visuals and does not bundle original binaries, artwork, decompiled source, or level data.

## Current verified research

The authoritative detailed report is [docs/reverse-engineering.md](docs/reverse-engineering.md). It supersedes the first-pass limitations and this checkpoint's former statement that decoded configuration was unavailable.

- Both Config bundles were decoded. The private analysis workspace retains 633 serialized layout assets and the actual JSON gameplay tables.
- Hotfix.dll method bodies establish full-shelf triple matching, whole-layer advancement, gray next-layer previews, placement before eligible full-shelf swapping, automatic key unlocking, targeted barrier progression, and pair-biased spawning.
- The base table has 1,044 records, including 600 type-zero levels. The variant tables overlap; they must not be summed into a stage count. The 633 assets are layouts rather than 633 confirmed numbered stages.
- Reverse Engineer Anything CLI 6.8 produced a managed-artifact evidence record for the same DLL. [docs/rea-evidence-summary.json](docs/rea-evidence-summary.json) retains its evidence ID, digest, counts, and limitations. REA verified metadata; separate dnfile/dncil inspection supports method-body findings.
- [tools/inspect_sorting_package.py](tools/inspect_sorting_package.py) reproduces extraction, statistics, hashes, and gameplay IL inspection without executing target code. Extracted output must remain outside this project.

## Implementation boundary

Shelf & Sprout uses its own generated puzzles, products, presentation, scoring, difficulty, and free assists. It is not an exact port. The current implementation and tests are described in [README.md](README.md) and `tests/`; a verified original-game rule does not automatically mean it is implemented here.

Completion with an unrestricted rescue assist is not proof of unaided legal-move solvability. Keep those validation claims distinct. The original match-sort mode's deadlock-check method returns false; static findings do not establish solver certification of original levels.

## Remaining research and improvements

1. Use the decoded table/method evidence for design decisions while writing new code and creating new levels.
2. If exact behavior is required, observe an authorized Android session to verify gesture selection, animation timing, active configuration variants, and event sequencing.
3. Extend coverage as needed for stars, bindings, bandages, pigments, specialized barriers, conveyor/drop modes, and difficulty-adjustment branches.
4. Test each newly implemented mechanic against layer reveal, swapping, undo, persistence, and assists. Distinguish unaided solvability proofs from booster-assisted completion.

Do not infer rules from names alone or redistribute the proprietary analytical inputs. The detailed report separates verified static rules from unknowns.
