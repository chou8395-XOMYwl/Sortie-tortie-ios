# Sortie-Tortie v4.8 verification

## Changes

- Original animal and landmark SVG scenes throughout all ten maps: three residents and eight prop families per region, 24 combinations and 40 trail decorations per map.
- Gameplay occupies the viewport with fixed body positioning, touch and wheel scroll prevention, safe areas and visual viewport resizing.
- Details opens a dialog instead of expanding the gameplay page.
- Short landscape boards use more stationary columns and side-by-side conveyor sections. Vertical motion is preserved while wide lanes arrange their three items across each shelf.
- Hidden-stock previews shrink within narrow shelves. Shelf row counting respects partial rows interrupted by full-width tracks.

## Automated checks

13 Node tests passed: campaign coverage, progression, star thresholds, saved-record validation, map geometry, Tortie motion/tier behavior, and map-scene variety.

Map browser audit passed 40 map/viewport cases (3,200 portal checks), at 320×568, 390×844, 844×390 and 1100×850.

## Interaction checks

- Entered level 1 through its portal landing page.
- Opened Details and verified modes, statistics and return action.
- Moved an item with tap-to-select and destination tap.
- Dragged grapes from shelf 1 to shelf 8 successfully.
- Dropped outside the board: item returned to shelf 8 and the drag ghost was removed.
- Attempted wheel and PageDown scrolling: document position stayed at zero and document height equaled viewport height.
- Dragged level 176 stock outside the board: original item remained, no move counted, and conveyor travel advanced 17.375 units during drag/settling.
- Visually reviewed Clover Commons and Moonflower Gardens, phone level 1, dense mixed conveyors, and landscape level 800.

## Limits

Browser checks run in Chromium with responsive iframes and simulated safe-area insets, not on physical iOS Safari. Layout coverage does not certify every possible player-created board state or guarantee 44-pixel targets on dense, very small screens. Moving shelves are intentionally clipped at conveyor entrances/exits; all stationary shelves must remain inside the play viewport.

## Final gameplay layout sweep

Passed all 3,200 cases (800 levels × four viewports) with zero failures: 390×844 with 59/34-pixel top/bottom safe areas; 320×568; 844×390 with 47-pixel side and 21-pixel bottom insets; 1100×850 desktop. Checks cover document/board overflow, status-bar spacing, header-to-board gaps, stationary shelf containment, all configured shelf counts, slot/art bounds and minimum dimensions (18-pixel slots, 16-pixel artwork). Decorative row-reveal transforms are disabled in this static geometry harness; conveyor animation remains live.
