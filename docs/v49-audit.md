# v4.9 audit

- Replayed 1,600 certified completions (800 levels with default and alternate seeds), totaling 247,620 legal moves. Every starting shelf contained stock; all campaigns won and dispatch orders completed. No items are created/deleted by the opening scramble.
- 43 automated tests passed, including engine rules, random seeds, saved state, swaps, gates, audio lifecycle, native media, stars, maps, Tortie, item-specific sound signatures and a double match returning two distinct item IDs.
- 44 browser layout regressions passed: 11 representative levels across four viewports including small portrait and safe-area landscape. Existing fixed-screen layout retained.
- Browser audio fixture played a real cake match through the application move handler: matched item cake, emitted effect cake, AudioContext running. Music was off in this fixture. This verifies playback scheduling, not physical iPhone speaker output.
- Browser verified Choose map starts closed, exposes ten illustrated choices, navigates to Apricot Orchard and closes again.
- Existing saved games and stars retained. Restart is needed to replace an already saved board with its new opening. No physical iOS test was performed.

The opening uses reversible legal moves; these establish solvability, not measured human difficulty. Previously empty locked reserve shelves are unlocked at creation, and receiving/filter restrictions on originally empty reserves are relaxed so their new stock can be moved. Stocked gates and other rules are preserved.
