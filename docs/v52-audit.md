# v5.2 validation

Removed the full-destination requirement for ordinary occupied-slot swaps. Updated help and the obsolete drag-test rejection message.

All 800 levels passed with two seeds (1,600 certified solutions, 272,970 moves). Rules, special constraints, saves and sound regression run: 24/25 initially passed. The new Undo fixture had invalid non-triple inventory; corrected the fixture, then all four targeted swap tests passed, including inventory conservation, Undo and hidden-row reveal. No production save validation was relaxed. Visual geometry and drag animation implementation are unchanged.
