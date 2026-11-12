# Shelf & Sprout v4.4 audit — 31 October 2026

Source: user-supplied `Shelf-and-Sprout-v4_4-Mobile-Deploy(1).zip` (800 levels).

## Fixes made before publication

- Horizontal conveyor carriers now size their hit targets and artwork within the actual shelf height. The original upload could overflow on short phones and desktop conveyors.
- Compact phone boards keep a minimum usable row height and scroll when a short screen cannot fit every shelf. Lower shelves remain reachable instead of clipping or compressing the goods.
- Product grid columns no longer expand to the intrinsic width of covered-item icons. Narrow stationary shelves beside vertical belts keep their covered goods inside their slots.
- Non-object saved preferences (such as JSON `null`) safely fall back to defaults. Saved level numbers are normalized to integers.
- Removed unrelated browser-extension styling and the stale rendered board snapshot embedded in the uploaded HTML. The app renders the current level at startup.
- Updated the build and downloads to deliver this 800-level version; source is in `web/`. The preceding 180-level implementation is retained in repository history and the legacy `src/` directory.

## Validation

- All 800 levels completed through legal moves with the default seed and an alternate seed: 1,600 successful solutions and 228,431 replayed moves. Every expedition contract completed along its certificate.
- Initial and completed saves validated for every level; save/restore and first-move undo checked for both seeds.
- 17 core regression groups passed, covering additional generated seeds, matching, swaps, hidden layers, locks, timer/freeze, shuffle conservation, rescue, undo and corrupt saves.
- Four additional regression groups passed for directional/filtered/fragile shelves, mystery pockets, and preference validation.
- Browser rendering sweep: all 2,400 level/viewport checks passed with zero failures. Result recorded in `tests/v44-browser-results.json`.
- Live Chromium interaction checks at level 176: a drag swap completed while the belts advanced; an invalid drag from a moving carrier returned without changing moves or inventory; no drag ghost remained after settlement.
- A real move persisted after reloading the release entry page in Chromium.
- Music entered the playing state after a real button click, and the Web Audio scheduler emitted notes. Pause returned the control to Play. This checks browser scheduling, not speaker output on a physical device.
- No runtime third-party scripts, remote artwork, advertising, analytics or network APIs were found in the supplied game code. Downloads are local to the same hosted game.

## Scope and limits

The layout sweep covers 800 initial boards at 390×844, 320×568 and 1100×850 CSS pixels, checking shelf counts, page width, slot sizes, and artwork/slot containment. Conveyor clipping at the track entrance and exit is intentional; carriers cycle into view. Level 176 and representative early/late layouts were also inspected visually. The test is not exhaustive across every subsequent player board or every device.

Physical iPhone/Safari touch and sound have not been tested in this environment. This remains an owner-private browser game, not a signed native iOS application. Progress is device-local; Home Screen installation does not provide guaranteed offline caching. Completion witnesses prove a path exists from the generated start, not that every player move avoids a dead end. Difficulty has not been measured through human playtesting.

## Audio follow-up — v4.4.1

Corrected the Play button update order (it previously notified the UI before installing the scheduler), raised the quiet music mix, added a saved master volume control and an explicit Test sound button under Pause, requested the playback audio session on supported browsers, and recovered the scheduler after interrupted/suspended contexts. Static asset URLs are versioned to avoid mixing cached releases.

Four targeted audio regression tests passed, including all 17 arrangements, volume/mute, interrupted-context recovery and scheduler state. Browser checks confirmed Play/Pause status, the test sound action, resume, and volume persistence across reload. Physical iPhone speaker output remains unverified; device volume and output routing still apply.


## Music and mobile follow-up — v4.4.2

Replaced live music synthesis with 17 original, locally bundled MP3 loops, rendered from the original score by `tools/render_world_music.py`. Native media playback starts synchronously on the Play gesture, reports blocked playback honestly, and survives pending-play cancellation. Effects retain Web Audio. The standalone download embeds all tracks.

Eight audio regression tests passed. All 17 encoded MP3s decoded with nonzero RMS and peaks below full scale. Chromium confirmed native audio readyState 4 with advancing playback time; Test sound uses a real music clip. This does not verify physical iPhone speaker output.

The shelf area now owns scrolling on small screens, with smaller minimum rows and persistent controls. Compact styling also applies to phone landscape. All 3,200 initial-board layout checks passed (800 levels at 320×568, 390×844, 844×390 and 1100×850). Level 176 was visually reviewed at phone sizes. Very dense boards still scroll to preserve usable items.


## Portal campaign — v4.5.0

Added a 40-page portal map, 800 individual level landing routes and campaign play routes, saved best stars and completion times, and a guard on campaign starts. Existing unlocked progress is retained; new wins unlock the next level. Historical completions receive one star without fabricated times. The clock is separate from undo snapshots and countdown freezes, and pauses on dialogs, maps and hidden pages. Page restoration resets its performance-clock baseline.

Twelve progression/audio/save checks passed, including award boundaries, replay retention, invalid records, route eligibility and finite targets for all 800 levels. Chromium interaction checks verified win → stars → next portal, reload persistence, locked direct links, pause timing, and native music playback. All 3,200 initial-board rendering checks passed at four sizes with the added timer. All 2,520 isolated portal rendering checks passed across 800 level pages and 40 map pages at widths 320, 390 and 844. The first high-frequency hash-navigation sweep hit navigation scheduling limits; the final rendering harness invokes the same route renderer without adding thousands of browser history entries. Actual navigation was tested separately through visible controls.

Targets use 3.5 seconds per certified solution move (or a shelf/depth estimate for generated early levels), rounded to 15 seconds with a 45-second minimum. Two-star targets are 1.65× longer. These are initial tuning values, not human playtesting results. Free assists remain allowed. Physical iPhone testing remains unverified.


## Illustrated regions — v4.6.0

Renamed the game Sortie-Tortie and replaced the 40 listing pages with ten illustrated regions of 80 levels each. Original SVG scenery, distinct winding trails, clickable level portals, locks, earned stars, and 20-level jump controls make up each map. Existing save keys, level IDs, timing rules, and gameplay remain intact. The site URL is unchanged to preserve device-local progress.

Ten progression/save/map unit tests passed. Browser checks covered all ten maps at 320×568, 390×844, 844×390 and 1100×850: 40 layouts and 3,200 portal bounds, target-size and route checks, with no problems. Visual review covered phone meadow and coastal maps. Actual clicks verified the locked level 241 landing, return to map 4, jump to level 281, and entering playable level 1. These are map checks, not a fresh gameplay-board audit. Physical iPhone testing remains unverified.


## Tortie companion — v4.7.0

Added an original SVG tortoise with a flower shell, rosy cheeks and a shared animation rig. Each win celebrates the current attempt: one-star wave, two-star dance, three-star leap and confetti. Best saved stars are independent of the current celebration. The same mascot follows each region's curved trail to selected portals, remembers its destination, and cancels obsolete walks on new selections or route changes. Locked portals retain their existing landing-page guard. Reduced-motion preferences skip the travel wait and decorative animation.

Twelve unit tests passed for save handling, progression, maps, mascot tiers and path interpolation across all regions. Browser QA checked 40 map layouts, 3,200 mascot positions and 12 celebration layouts at 320×568, 390×844, 844×390 and 1100×850. It also verified moving coordinates, latest-tap navigation, locked destinations, route cancellation and reduced-motion arrival. Isolated completion fixtures use real engine rescues and controlled completion times, without changing production saves. Test fixtures wait for native dialog close events and avoid queued history races during layout sweeps. A native dialog close handler now ignores stale close events after the dialog has already reopened, preventing rapid repeat celebrations from being hidden. Frame-rate performance and physical iPhone behavior were not measured.


## Mobile spacing correction — v4.7.1

The completion timer added another child to the compact board, but its fixed grid template still assigned the flexible row to the level header. This stretched the header and left a large gap above the stock. The compact board now stacks natural-height controls above one flexible scroll viewport, including optional conveyor and contract controls. Portrait header buttons use their own row. Safe-area variables cover Home Screen status bars and landscape cutouts; a portrait standalone fallback protects the initial zero-inset layout.

All 3,200 initial-board checks passed (800 levels at 390×844, 320×568, 844×390 and 1100×850). The audit now checks stretched headers, gaps before shelves, header button containment, usable stock height and whole-page overflow in addition to shelf/item containment. It simulates top/bottom insets on the 390px phone and side/bottom insets in landscape. Level 1 was visually reviewed and the Details toggle checked. Twelve existing progression/save/map/mascot unit tests passed. Physical iPhone safe-area behavior remains unverified.
