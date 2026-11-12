# Verification record

October 30, 2026. This record describes the original Shelf & Sprout browser release, not execution of the Sortime APK.

## Engine

`node --test tests/engine.test.cjs`: **21 tests passed, zero failures**. The saved run is in `tests/engine-results.txt`.

- All 36 campaign starts and 100 additional seeded starts were completed by replaying legal moves, without Rescue. Repeated seeds generated identical boards.
- Forty reshuffles preserved inventory and had executable completion paths; the final single-triple case also passed.
- Tested full-row triples, dual matches after a swap, whole-row reveals, no single-slot refill, partial-target rejection, same-shelf swaps, invalid/no-effect moves, lock opening, reveal cascades, undo, timers/freezes, save validation/round trips, and Rescue inventory conservation.

These tests establish the tested states and the generator's acceptance check. They do not claim an exhaustive solver for every possible player-created state. A bounded search can decline to provide a hint even if a solution exists.

## Expansion verification

- Replayed all 84 new catalog witnesses with campaign and alternate product-identity seeds (168 complete runs), without hints, shuffle, or Rescue.
- Asserted exactly three spare slots, the intended type counts and depths, 84 distinct boards, scattered gaps for Expert/Master, and no pre-completed shelf triples. The larger boards can have three copies visible across different shelves.
- Checked hints, save round trips, undo, reshuffling and solver completion at both ends of every new chapter.
- Added a regression for solver excavation across a partial front row: moving its last item must not continue moving the newly revealed row in the same macro action.
- Browser expansion check: opened Hard levels, switched to Master, launched level 120 directly, made a hinted legal move, and reloaded. Level 120, 150 remaining goods and one move were retained.
- The expanded chapter selector was visually checked at 390px; its buttons and close control fit inside the viewport without horizontal overflow.
- Difficulty metrics record properties of one reference solution, not a proof of optimal move count or subjective human difficulty.

## Browser verification

The built standalone page was exercised through browser controls, with visible-state checks. Browser testing used no production account data.

- Completed level 1 through hints and legal product selections: four sets cleared in three moves, then advanced to level 2.
- Verified level unlock, a move surviving reload, undo after reload, and a hidden row revealing after a triple.
- Opened help and pause dialogs; the paused clock remained at 3:51 between observations. Resuming and Freeze displayed the frozen-clock state.
- Opened a surprise puzzle with multiple hidden layers and preview rows.
- Inspected 390px and 320px iframe viewports. Their document widths matched their available widths (375px and 305px after scrollbars), with no horizontal overflow. Visual layout remained readable.
- No app-origin JavaScript error was observed in the inspected console output. Browser-extension metadata errors were unrelated to the game.

Physical touch dragging, full campaign playthrough in the UI, timeout UI, and date rollover via a simulated clock were not browser-tested. Engine completion, timers, and locks were covered by automated tests.

## Research reproduction

The analysis tool was rerun on the supplied XAPK. It recovered 633 serialized layouts, indexed 2,716 gameplay/nested methods, reported zero method-body decode errors, and reproduced the DLL digest and table counts in the report. Method decoding is not a claim that every decoded method was manually audited.

## Limits

This release was not tested on a physical Android/iOS device or in every browser engine. Narrow-width iframe checks exercise responsive layout, not a physical touchscreen. File-origin browser storage differs by browser and file viewer. There is no native Android build or exhaustive parity test against the original app.

## Larger-shelf release

### Phone fit follow-up

The largest board (level 120, fourteen shelves and 390 goods) was checked in 390 × 700 and 320 × 568 browser iframe viewports. Document width and height exactly matched each viewport, with no horizontal or vertical overflow. All 42 front slots were visible. Product targets measured at least 53 × 53.8 pixels in the larger viewport and 34.1 × 42.2 pixels in the smaller one; the smallest view trades target size for seeing the whole board. Details exposes the larger scrolling layout and settings; Full board restores the compact view. Both transitions were verified. Timed mode now shows the clock in the board header. JavaScript syntax validation passed. This UI-only change does not alter the engine or level data; the previous 21 engine test groups remain applicable. Physical iPhone and Safari testing is still required before an iOS release.

All 120 levels increased: 8–12 shelves in the original chapter, 10 Hard, 12 Expert, and 14 Master. The 84 challenge boards were regenerated and their complete legal paths replayed with default and alternate seeds. Two new test groups verify increased shelf counts and lossless expansion of older saved snapshots. Desktop uses three columns, phones two. Older engine-run records above describe the checks retained; the new run appears in tests/engine-results.txt.

Browser checks confirmed an older level-120 save expanded from six to fourteen shelves while retaining one move and 150 remaining goods. Starting the new level-120 layout showed fourteen shelves, 390 goods and exactly three empty slots. Desktop displayed three columns; a 390px iframe displayed two, with equal document and viewport widths (375px after the scrollbar) and no horizontal overflow. All 21 automated tests passed.

## Music and drag release

- All 21 engine test groups passed after adding the read-only moveError method, which delegates to the same legality function as move.
- Audio lifecycle tests passed using a Web Audio mock: gesture initialization, one context and scheduler, looping score, pause/resume without catch-up, and independent music/effect routing.
- Browser pointer checks on level 120: rejected a swap onto a partially empty shelf with zero moves recorded; the returning ghost cleaned up and the source stayed unchanged. A legal drag into an empty slot recorded one move; tap/tap moved it back. A full-shelf swap exchanged both products and removed both animation ghosts.
- Music off persisted across navigation; toggling on and pause/resume controls worked. No game-origin error was found in inspected console output.
- The 320 × 568 phone frame still fit all fourteen shelves with no overflow, including the new music toggle.
- This environment did not provide an audible listening check. Audio scheduling is covered by mock tests; physical iPhone audio, touch interruptions, and reduced-motion animation behavior still need device verification.

## Touch drag regression fix

The first smooth-drag release incorrectly treated a bubbling lostpointercapture event from a touched product as capture loss on the board. Touch browsers implicitly capture the product, then our drag handler transfers capture to the board. This transfer must not cancel the gesture. The handler now checks that the event originated on the board itself before cancelling.

A minimal DOM/event regression harness executes the actual gesture handler source with modeled implicit capture and capture transfer. Before the fix, three of eight scenarios failed, including the touch move; after the fix, all eight passed. Coverage includes touch and mouse placement, rejected drops, actual capture loss, pointer cancellation and retry, taps, reduced-motion outside-board returns, and cancellation during landing animation. These are modeled event sequences, not physical-device tests.

Browser mouse checks after the fix confirmed a blocked drop left moves unchanged and removed its ghost; a subsequent valid drop recorded exactly one move, and tap/tap still moved the product back. Physical iPhone confirmation remains outstanding. The gameplay engine and audio code are unchanged from their previously passing checks.

## Music playback compatibility fix

Replaced the live Web Audio music scheduler with an embedded, original 18.46-second PCM WAV loop. Music play() runs synchronously from click, touchend or keydown activation, with an explicit Play control. The control reflects confirmed media playback, and a rejected play request remains retryable instead of claiming Music on. Match effects remain separate and resume both suspended and interrupted audio contexts. There are no external audio assets or streaming dependencies.

Ten audio tests passed: no false autoplay state, synchronous gesture playback, rejection and retry, duplicate prevention, pause during startup, position-preserving resume, external interruption, stale request races, interrupted effects, and the bundled waveform. The WAV is mono 22,050 Hz/16-bit PCM with peak 0.50 and RMS 0.070; it contains measurable audio with headroom. All eight drag regression tests also passed unchanged.

Browser verification inspected the actual media element: after Play it was unpaused, unmuted, fully loaded, and error-free. Its playback time advanced from 0.30 to 7.29 seconds. Opening Pause stopped it at 7.37 seconds; resuming continued at 7.54. Music off remained paused during another game action and after a reload. Explicit Play restarted it successfully after reload. These checks establish decoding and playback progression in the available browser, not audible speaker output on a physical iPhone.

## Conveyor expansion verification

All 22 engine test groups passed, including replaying the certified completion witnesses of all 60 conveyor configurations. Ten audio and eight gesture tests also passed. The gesture harness boundary was updated to exclude the new independent conveyor scheduler.

Browser checks: opened level 121 and observed shelf positions advancing; opened level 180 in a 390 × 700 iframe, confirmed document dimensions matched the viewport, held the belts, dragged a strawberry from conveyor shelf 4 to an empty stationary slot, and verified exactly one recorded move with no leftover ghost. Next shelves cycled the carriers. No physical iPhone or full human playthrough was performed; the increased difficulty is designed, not measured by a player study.

## Mixed layouts and mystery pockets

The expansion now interleaves eight layout recipes instead of grouping one mechanism per chapter. Variable-capacity shelves are supported throughout legality, matching, snapshot validation, solver targets, shuffle and rescue. One-item pockets cannot match alone and reveal only the next item when emptied; no preview is rendered.

All 23 engine groups passed, including complete witnesses for all 60 revised levels and single-slot reveal/undo/save/rescue checks. A separate shuffle check preserved all 141 items and three one-slot pockets on level 124. Ten audio and eight gesture tests passed. Browser checks at 390 × 700 verified the center vertical belt between stationary columns (123), a pocket-to-shelf drag revealing the next item (124), and mixed-axis tracks with pockets (128), with no page overflow on the mixed board. Mixed-track product artwork measured 108 × 51.5 pixels after sizing correction. Physical phone testing and human difficulty calibration remain outstanding.
