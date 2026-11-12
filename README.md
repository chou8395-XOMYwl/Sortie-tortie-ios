## v7.0.0 — Tortie & the tangled wish

- Original rescue adventure across ten themed habitats, with 100 animals in trapped and freed forms. Completing each eight-level chapter frees one friend; 80 levels restore a habitat.
- Opening story introduces Tortie and his sister Tangle. Rescue and habitat-ending scenes are skippable and replayable in the journal. Freed friends remain happy in puzzles and appear on their map.
- Preserved varied sorting, swaps, hidden stock, gates, moving belts and expedition mechanics. Certified catalogue palettes now use ten distinct match identities per habitat.
- Each hard deadline is the previous release’s two-star target. Three stars require the first third of the new deadline; two require two thirds. Pauses and story scenes do not consume time.
- Earned stars, cleared levels and Tortie customizations migrate. In-flight older puzzles restart to safely convert their item identities and deadlines. Older clears automatically credit animal rescues.
- Validation results are recorded in docs/v70-audit.md. Physical iPhone audio remains a device-level verification limitation.

## v6.5.0 — a storybook identity

- Centered original vector wordmark with hand-drawn rounded letters and a tiny tortoise, used on maps, level landings, and gameplay.
- Cohesive cream/clover palette, rounded typography, simpler buttons, drawn toolbar symbols, and refined menus and reward panels.
- Compact header treatment preserves shelf space on short screens. Conveyor resize updates are scheduled outside the observer callback to avoid reentrant layout notifications.
- Verified 44 representative layouts at four viewport sizes with zero bounds, overflow, or runtime errors. Mobile map-to-level-to-game navigation and menu opening were checked visually.

## v6.4.0 — soft toy art and living maps

- Original vector art now uses rounded color shading and soft shadows across food, birds, dogs, and map scenery.
- Each region has two new themed landmarks and 30 vignette combinations; the ten maps include 20 new landmarks in total.
- Butterflies flutter, grass sways, residents blink and breathe, water shimmers, and region-specific decorations move gently.
- Off-screen scenes pause; Reduce Motion disables decorative animation. Decoration does not intercept portal taps.
- Validation: 10 targeted art/map tests passed; 36 representative mobile, landscape, and desktop layouts passed without overflow or item bounds failures.

## v6.3.0 — garden birds and milestone challenges

- Twelve original SVG bird designs unlock after 80 distinct campaign clears. Choose birds, treats, dog cameos (160 clears), or all dogs (400 clears) in Menu → Item art. Selection survives backups.
- Hints name the item and destination and explain verified immediate matches or revealed stock without changing the board.
- Eight authored mechanic combinations rotate through every tenth-level milestone: Sky garden, Picnic crossing, Twin-shelf tangle, Carousel courier, Perfect little garden, Treetop deliveries, Crossing constellations, Garden gala. Milestones have special board accents and portal labels.
- All 800 default-seed solution routes complete, no empty regular-shelf starts, and positive three-star movement budgets. All 80 prior-release in-progress milestone fixtures restore and complete their original solutions.
- Browser QA: 60 layouts across four viewport sizes passed; art chooser correctly enables birds at 80 and keeps dog tiers locked.
- Bird artwork keeps the existing uniform sprite canvas. Audio and dragging lifecycle code unchanged.

## v6.2.0 — results and rewards

- Win screen shows this run’s stars, time, personal best, and next-star time gap.
- Replay for stars restores the same seeded puzzle; loss action explicitly says Retry same puzzle.
- Pet rewards show the next unlock, silhouettes, and a prominent remaining-level countdown.
- Bridge deadlines include the toll cost of the certified route, preserving the 1/3 and 2/3 star thresholds and approximately 0.9 seconds per certified move for three stars.
- Audit: all 800 default campaign routes complete at one second per move, zero empty regular-shelf starts, positive three-star movement budgets on every level. This is constructive-route validation, not human completion-time evidence. Conveyor exposure is recorded; natural waiting time is not simulated. Next shelves remains available to avoid waiting for stock.
- Validated reward boundaries, best-score preservation, alternate-seed bridge budgets, deterministic retries, and mobile results at 320×568 and 390×844. No page scrolling observed, next action visible.

## v6.1.0 — mobile polish

- Compact Hint / Undo / Guide toolbar; other actions live in Menu.
- Uniform item sizing follows ordinary shelves; basket dock adapts to match.
- Valid drag targets and Swap / Place feedback.
- First-time visual mechanic introductions, remembered in saves and backups.
- Downloadable progress backups, reviewed file restores, version and update check.
- Verified 128 layouts across four screen sizes; 19 drag, audio recovery, transfer and lifecycle checks passed. Native asset-bundle check requires a separate iOS build and was not validated in this web release.

## 6.0.1 sound recovery

Effects now rebuild after interruptions even without a background notification, detect a stopped audio clock, and recover from a hung resume on the next interaction. Pause → Restart & test effects provides manual recovery without resetting progress. Native iOS reactivates its playback session on foreground entry. Automated audio lifecycle tests pass; audible output on a physical iPhone still requires device verification.

# Sortie-Tortie 6.0: timed expeditions

The 800-level campaign interleaves quick bites, switch tracks, linked shelves, delivery orders, carousels, elevators, one-use baskets, match-powered bridges, gardens, efficiency puzzles and order rushes. Every twentieth level combines deliveries, switches and bridges; later levels mix additional mechanics.

Every level has a hard active-play limit based on its certified solution. Three stars: first third of the limit. Two stars: first two thirds. One star: finish before expiry. Pausing or leaving the app pauses active time. Undo never refunds elapsed time. Timer freezing, relaxed mode and extra-time continues are removed. Efficiency puzzles also enforce a move budget, including rescues.

Matches open bridge crossings for three moves; crossing a closed bridge costs three seconds. Gardens bloom when their pictured goods match. Delivery matches queue in order, preserving early matches, and unlock a basket. One-use baskets retire after retrieving their item into an empty slot. Guide explains the current level. Shuffle is unavailable on objective levels to preserve their stock.

Existing unlocked levels, earned stars, pets and customization remain. In-progress pre-6.0 attempts restart under the new rules. Previous stars are not revoked. The iOS source requires building/signing with Xcode on a Mac; web checks do not substitute for physical-device testing.

## v5.9 — Sound effects recover after backgrounding

Browser visibility/page lifecycle and native app state now retire the effects audio graph on background. A foreground user gesture rebuilds it with the saved volume. Stale pending resume promises cannot revive retired contexts. Regression checks cover interrupted graphs, hung resumes, repeated lifecycle notifications and muted recovery. Physical iPhone background/foreground testing remains to be confirmed.

## v5.8 — Tougher three-star times and headwear

Three-star limits are half the previous allowance, rounded down to five seconds (minimum 20 seconds). Two-star limits and earned records are preserved. Headwear replaces neckwear with eight hats/headphone options and five hairstyles, anchored to the animated head. Shell accessories remain on the shell. Legacy headphones migrate to headwear; other retired neckwear is removed.

Validation: 15 focused progression, compatibility, customization and audio tests passed. Browser verified head placement and hairstyle persistence after reload.

## v5.7 — Harder campaign from the start

Level 1 has deeper stock. Moving shelves start at level 2; certified match gates at level 4, surges at 6, match reversals at 9, mixed reversing lanes at 10. Levels 37–120 now interleave conveyor patterns too. More mixed stock and reversible opening scrambles throughout all 800 levels. Existing saved attempts retain their stock; restart to play the new opening. Mystery covers remain removed.

## v5.6 — Tortie’s dress-up closet

12 shell colors, 8 skin colors, 14 accessories, 10 patterns, 6 eyewear and 6 neckwear choices. Saved outfits appear on maps and wins, and transfer with progress. Surprise me randomizes the preview; Save commits it. Original synthesized two-syllable woohoo plays on wins and via the preview button, respecting effects mute and master volume.

## v5.5 — Consistent shelves and pet portraits

All foreground items share one responsive size across stationary shelves, pockets and conveyors. Empty slots reveal the same shelf surface as occupied slots. Original Yorkie and black miniature schnauzer portraits now have reference-inspired coats, ears and facial features.

## v5.4 — Visible front items

Removed covered question-mark goods throughout the campaign. Front items are immediately visible and selectable, including existing saves. Hidden stock behind shelves and single-item pockets remains. Updated web and iOS project packages.

## v5.3 — Capacitor iOS project

See START-HERE-iOS.md for Mac setup. Bundled offline game, native haptics/lifecycle/clipboard, and local progress transfer. Native compilation/signing and device testing remain required.

## v5.2 — Flexible swaps

Swap different goods between occupied slots even when either shelf has empty spaces. Empty-slot moves, matches, hidden-row reveals and Undo retain their existing behavior. Gates and special directional/filter/fragile restrictions remain. Updated in-game help explains flexible swaps and the earlier mechanics.

## v5.1 — Your buddy, earlier challenges

Moving belts begin at level 3; levels 3–36 alternate early conveyor layouts, peekable covered goods and bonus shelves. Music has faster tempos and fuller rhythmic backing across all 17 original tracks. Choose **Customize Tortie** on a map or in Pause to rename and style your companion; changes persist on this device and apply to the trail and victories.

## v5.0 — Sunshine & extra stock

Brighter original food and Tortie art, 24 victory titles plus extra turtle puns, visible pet reward progress on maps and victories, and a pet details dialog. All maps currently share the 12 food designs; map scenery and level mechanics vary.

Every new level adds 12–24 items in mixed front layers, retaining a certified solution and stocked starting shelves. Existing saved attempts remain intact; restart to apply the new generation. Star targets account for the extra solving steps. Pet milestones remain 160 and 400 unique clears.

# Sortie-Tortie — v4.4 audited

Original, ad-free sorting game with 800 levels, moving conveyors, hidden stock, mystery pockets, dispatch contracts, gated shelves and original procedural music. No external scripts, fonts, ads, analytics, purchases or runtime network dependencies.

## Play

Use the hosted game in Safari or another modern browser. On iPhone, open the website in Safari and use Share → Add to Home Screen. This is a browser game, not a signed native iOS app. Progress is stored on the current browser/device; it is not synced across devices. Private hosting requires the owner's access.

Tap a product then a destination, or drag it. Three identical goods on one three-slot shelf clear together. Emptying a front row reveals the next hidden row. A full destination shelf accepts swaps; partially filled shelves accept drops only into empty slots. Mystery pockets hold one visible item and reveal more when emptied.

Conveyors keep moving during dragging and return animations. Hold belts pauses them deliberately; Next shelves brings more stock into reach. Reduced-motion settings also stop automatic movement. Invalid drops return to the source's current position. Calm mode is untimed. Undo, Rescue and Shuffle remain free.

Tap Play for original background music played through the browser’s native media player. Pause → Game volume adjusts both music and effects; Test sound checks playback. Each world has its own locally bundled MP3 arrangement; effects remain synthesized. Sound effects have a separate toggle. Browser audio requires an activation gesture, and device mute/volume settings still apply.

A single-file playable copy and a multi-file static ZIP are available on the downloads page. Local iPhone Files previews may not run JavaScript; use the hosted Safari version for reliable play and saves. Home Screen installation does not promise offline caching.

## Portal campaign and stars

The home page is an illustrated atlas with ten distinct regions of 80 levels each. Each region has a winding, scrollable trail of portals, original vector landmarks and scenery, and jump controls for each 20-level stretch. Each of the 800 levels has its own address (`#level/176`), landing page, star targets and best time. Enter a portal to play; clearing it unlocks the next level. Existing unlocked progress and previously completed levels are retained. Historical completions receive one completion star without inventing a best time.

Three stars require meeting the faster target, two require the longer target, and every completion earns one. Targets scale with puzzle size / certified solution length and are an initial tuning, not measured human difficulty. Time counts active play, including hints and free assists, but excludes dialogs, hidden tabs and the map. Undo and countdown freezes do not rewind the star clock. Best stars and fastest time are retained across replays and saved locally. Old unfinished sessions without tracked time receive completion credit; restart to set a timed result.

## Source and audit

`web/` is the canonical v4.4 source imported from the user-supplied Mobile Deploy ZIP, with audit fixes documented in `docs/v44-audit.md`. `src/` and the unprefixed older tests preserve the previous 180-level implementation for historical reference; they are not used by this release's build. Previous research documents describe the earlier reverse-engineering study, not proprietary code included in this game.

Build with Python 3; test with Node.js:

```sh
python3 build.py
node tests/v44-audit.cjs
node --test tests/v44-rules.test.cjs tests/v44-save.test.cjs
python3 tools/make-v44-browser-audit.py
```

The last command adds development-only `dist/qa-*` pages for browser layout checks. Remove them before publishing. Run the rendering audit through the QA page at 320×568, 390×844, 844×390 landscape and 1100×850 desktop. Engine certificates are legal solutions, not guarantees against every player-created dead end or evidence of human-tested difficulty. Native iPhone/Safari device testing remains separate from desktop Chromium responsive checks.

## Tortie companion (v4.7)

The original flower-shell tortoise appears on every region map and follows the trail to selected portals before their landing page opens. The latest selection wins if players tap again mid-walk. The same character celebrates each completed puzzle: a wave for one star, a happy dance for two, and a confetti leap for three. Celebrations use the current attempt; best stars remain saved separately. Reduced-motion settings disable decorative movement and skip the travel wait.

## Mobile spacing fix (v4.7.1)

Compact play now gives the clock, level header, conveyor controls and contracts their natural height, with the remaining space reserved for scrollable shelves. The header uses two rows on portrait phones so its buttons fit. Home Screen safe areas and landscape side insets are respected.

## Living maps and fixed-screen play (v4.8)

All ten regions now contain three themed animal species, eight kinds of landmarks, 24 combinations of small scenes, and 40 trail decorations. Original SVG illustrations keep the downloads self-contained. Portal positions, unlocks and saved stars are unchanged.

Gameplay now fills the available viewport without page scrolling. Shelves share the remaining board space; short landscape layouts use additional columns. Resize and visual viewport changes recalculate the fit, with safe-area padding for phone cutouts. Hidden-stock previews shrink within narrow shelves. Details opens a dialog for modes and stats rather than expanding the page. The atlas remains scrollable so all 80 portals in a region are accessible.

## Stocked openings, match sounds and map selection (v4.9)

New levels start with goods on every shelf, with empty buffer shelves distributed into the puzzle and additional reversible swaps. Individual open slots remain available. All 800 campaign levels retain checked completion paths; this does not guarantee a higher optimal move count for every seed. Gates on previously empty reserve shelves open at the start; receiving/filter restrictions on originally empty reserves are relaxed to keep their opening stock movable. Other level mechanics remain in place. Saved sessions are preserved; restart an older in-progress level to use the new opening.

Each item has a distinct match motif. Matches now report the actual cleared items, including both types in a double match, and resume the effects context before playing. Effects are louder, respect Sound on/off and the volume slider, and work independently of background music. Pause includes Test match sound. Browser gesture and device-volume requirements still apply.

Choose map expands an illustrated selector; choosing a region closes it. The horizontal map toolbar is no longer shown by default.

## v6.0.2 — Larger board items
Dense center-belt portrait layouts give more width to the three-item side shelves. Item art uses the available slot area with less padding, sharing the same size across shelves and belts (level 9 at 390px: 30px to 40px wide). Mobile shelf labels stay on one line. No gameplay, audio, progress, or timing changes.
Validation: 116 representative level/viewport combinations (390×844, 320×568, 844×390, 1100×850), zero layout failures; all 8 drag regression tests passed. Physical iPhone visual confirmation remains user-side.

## v6.0.3 — Compact bonus baskets; ordinary pockets retired
Ordinary one-slot pockets become regular three-slot shelves with their original stock and shelf indices preserved. Certified solution paths still work, and existing sessions/history expand the old rows without discarding items or player progress. One-use and delivery baskets use a compact labeled dock, below the board in portrait and alongside it in landscape. The one-use basket still retires after retrieval into an empty slot; Undo restores it. Small screens use tighter shelf spacing.
Validation: all 800 certified routes finish with their objectives; all 800 openings have no ordinary one-slot pockets or empty normal shelves; previous-release save can resume through completion; basket rejection/restore/retirement/undo checks and eight drag regressions pass.
Browser validation: 124 representative layouts at four viewport sizes passed without clipping or scrolling; manually placed and dragged an item out of the compact basket and confirmed retirement while conveyors continued moving.

## v6.0.4 — Level entrance fits the screen
Level landing pages use a fixed viewport with compact spacing and responsive fitting, keeping the portal button and level information visible without document scrolling. Short landscape screens use two columns. The fixed layout is removed when navigating to gameplay or the atlas. Verified 20 combinations of five level descriptions across 390×844, 320×568, 844×390 and 1100×850, plus entering gameplay from the portal button.
