# Sortime 1.1.8: verified gameplay findings

Updated October 30, 2026. Target: the user's Android XAPK, package `com.tapcolor.puzzle.sort.goods.match.triple`, version 1.1.8. These are **static findings from shipped data and managed IL**, not observations of a running Android session. Shelf & Sprout is independently authored and does not import Sortime's assembly, art, sounds, product IDs, layouts, or decompiled source.

## Evidence recovered

The first-pass report enumerated names and could not read the two Config bundles. Subsequent analysis decoded both bundles, parsed 633 Unity serialized level assets, read the JSON gameplay tables, and examined focused method bodies. Those decoded artifacts and disassembly remain in the private analysis workspace. The former checkpoint's statement that they were unavailable is superseded by this report.

The Config bundles use a repeating 16-byte XOR transform. Reversing it restores valid UnityFS signatures, sizes, block tables, and payloads readable by UnityPy. Their contents include 128 TextAssets and 633 MonoBehaviour layout assets. Hotfix.dll was separately recovered through its Unity TextAsset.

| Target | SHA-256 |
| --- | --- |
| Supplied XAPK | `627ba24ab3096965fc3999ce592ceb1adc09d9657e3ec9d95e9712e40a62ef4e` |
| Hotfix.dll | `25e5b29a71d8fc0303e9b4c5269a05eb237e817602343d81f3488158511fba5f` |

### Actual Reverse Engineer Anything result

REA CLI 6.8's `inspect-managed-artifact` operation produced evidence ID `ev_6534dbe09823722439400f5600d6500a7c645100b147b99117c95c10f8620f56` for the same DLL digest. Its `rea-dotnet-static` provider verified a 3,373,568-byte managed PE, CIL implementation, AnyCPU managed architecture, metadata version `v4.0.30319`, 3,394 TypeDef rows, and 23,409 MethodDef rows. Metadata coverage is reported complete with no issues. The PE container's x86 machine field does not mean this managed assembly requires an x86 Android device; REA separately derives its managed architecture as AnyCPU.

REA explicitly states that this operation did not load the assembly, resolve dependencies through a CLR, decompile C#, or execute target code. Therefore REA establishes artifact classification and metadata; the gameplay findings below come from separate dnfile/dncil method-body inspection and UnityPy configuration decoding. [rea-evidence-summary.json](rea-evidence-summary.json) retains a concise redistributable summary. The full evidence remains with the private analysis artifacts.

## Matching, movement, and shelf layers

| Behavior | What the actual method body establishes | Hotfix.dll evidence |
| --- | --- | --- |
| Ordinary matching | Current-group capacity must exceed two. Every slot needs an idle item permitting normal removal, and every ID must equal the first item's ID. On ordinary three-slot shelves this means a full-shelf triple. | `ContainerGroup.CanRemoveGroupItems`, `0x06003b10`; predicate `0x06003b2a` |
| Small shelves | One- and two-slot groups cannot trigger ordinary matching. Groups with capacity at least two can participate in swapping. | `CanSwapGroupItems`, `0x06003b11`; `tbcontainer` |
| Layer visibility | Group zero displays products normally, group one displays gray previews, and deeper groups hide products. | `ContainerStateSwitch.UpdateSwitchState`, `0x06003b7f`, body-reader offsets `0x004e–0x0075` |
| Layer advance | Empty hidden groups are removed. An empty front group is removed as a whole and a switch transition advances the next group. An individual vacated slot does not independently pull stock from behind. | `ContainerBase.CheckGroupState`, `0x06003ae5`; `RemoveGroup`, `0x06003ac5` |
| Placement restrictions | Targets reject placement when they have a barrier, are covered, disallow dragged items, are non-idle, are dropping, or have no current group. | `ContainerBase.Try2AddItems`, `0x06003ae0` |
| Drop priority | The drag handler first tries available-slot placement, then swapping if placement fails. | `LevelInput.TryFindDropOrSwapResult`, `0x0600432a` |
| Swap eligibility | Only one selected item swaps. The target must be a full eligible shelf with capacity at least two. Its nearest slot is considered; source and target cannot be the identical slot. The target item must be idle and swappable. | `CanTrySwap`, `0x0600432e`; `TryGetContainerSwapResult`, `0x06004331`; `CanSwapAsTarget`, `0x06003ae1`; `CanBeSwapTargetSlot`, `0x06004334` |
| Swap availability | Both cross-shelf and same-shelf swap flags are explicitly enabled at initialization. A draggable item with a binding object or bandage is not swappable. | `GameLevel.InitConfig`, `0x06003fa8`, offsets `0x0015–0x001e`; `ContainerItemBase.CanBeSwapItem`, `0x06003baa` |
| Logical space | A visually empty slot is state one. Logical emptiness also includes occupied slots whose special item explicitly counts as space. | `ContainerGroupSlot.IsEmptyInShow`, `0x06003b39`; `IsEmptyInLogic`, `0x06003b3a` |

Offsets above are dncil body-reader offsets including the method header, not zero-based IL labels. Metadata tokens are the most portable anchors for this exact assembly.

## Keys, barriers, and special objects

Keys are **not draggable or swappable** and count as logical space. A key automatically unlocks its associated zone when it reaches the top and its current container is outside a zone. It must have a valid associated zone. This is reveal-to-unlock, not dragging a key onto a lock. Evidence: `ContainerItemKey.CanDragMove` (`0x06003c01`), `CanBeSwapItem` (`0x06003c02`), `CanBeRegardedAsSpaceInLogic` (`0x06003c00`), and `CheckCanUnlockZone` (`0x06003c09`).

Barrier progression targets one current valid barrier, retaining it until dead. Selection sorts by configured barrier ID and then entity ID. A trigger counter checks `RemoveTimes` before reducing HP; `RemoveHp` reduces HP by one. Thus the original should not be described as reducing every barrier on each match. Evidence: `LevelEntities.TryReduceBarrierHpByRemoveTimes` (`0x06003c4c`), ordering predicates (`0x06005811–12`), `Barrier.RecordRemoveTriggerAndCheckCanReduceHp` (`0x06003cfd`), and `RemoveHp` (`0x06003cff`). Split and butterfly barriers have specialized classes whose full behavior was not reconstructed.

Stars take a separate match-skill path before ordinary matching. Bindings, bandages, pigments, fake items, conveyors, and drop-sort modes have dedicated fields/classes. Their presence is established; this report does not claim exhaustive behavior coverage of every special mode.

## Actual level data

The 633 serialized assets are layouts, not 633 numbered stages. They contain container identities/positions, container parameters, barrier parameters, starting spawn-group indices, initial-fill exclusions, zones, and skill boxes. Layouts contain 2–33 containers; 98 contain zones and 90 contain skill boxes. The 30 container definitions comprise 17 capacity-three, 11 capacity-one, and 2 capacity-two definitions.

| Shipped table | Records | Distinct layouts referenced | Fixed configurations | LevelType counts |
| --- | ---: | ---: | ---: | --- |
| `tblevel` | 1,044 | 470 | 39 | 0:600, 1:300, 2:20, 3:5, 4:27, 5:92 |
| `tblevel_b` | 1,044 | 470 | 39 | Same as `tblevel` |
| `tblevel_c` | 1,201 | 511 | 44 | 0:707, 1:350, 2:20, 3:5, 4:27, 5:92 |
| `tblevel_iaa` | 854 | 334 | 18 | 0:510, 1:200, 2:20, 3:5, 4:27, 5:92 |
| `tblevel_iaa_b` | 854 | 334 | 18 | Same as `tblevel_iaa` |

The base and `_b` tables are byte-identical; the two IAA tables are likewise identical. These overlapping variants must not be summed into a stage count. Which variant a live installation selects was not observed.

Fields include `LevelAsset`, `RemoveGroupNum`, `ContainerItems`, `InitEmptyNum`, `InitRemoveGroupNum`, `FillGroupNum`, `BingoRate`, `Time`, `FixedConfig`, obstacles, and difficulty adjustment. `FixedConfig` is **[container][layer][slot]**, with zero meaning empty. The first base-table tutorial uses 3 shelves, 12 products forming 4 triples, 3 initially empty front slots, and configured time 9999. The second base record requests 14 triples, 3 initial empty slots, and 205 seconds; the second IAA record requests 12 triples and 7 initial empty slots. These are factual comparisons; the original arrangements are not reused in Shelf & Sprout.

For the 600 base-table type-zero records, `RemoveGroupNum` ranges 4–89, `InitEmptyNum` 2–23, `InitRemoveGroupNum` 2–14, `FillGroupNum` 0–10, `BingoRate` 50–100, and `Time` 85–9999. These values precede player-specific adjustment and are not guaranteed runtime settings.

## Verified spawning pipeline

1. **Saved data, then fixed layouts.** `LevelItemsSpawner.SpawnContainerItems` (`0x06003e6f`) uses saved container data when available, otherwise fixed configuration when supplied, otherwise procedural spawning.
2. **Matching inventory.** For each configured removal group, it adds three copies of the next product ID to a pool, cycling through the configured list. Weighting, fake-item handling, initial empty-space placement, and filling follow. Inventory does not come from independent unrestricted random choices for each slot.
3. **Front-layer seeding.** `FillFirstGroup` (`0x06003e19`) selects IDs using weighting and `InitRemoveGroupNum`, takes up to three copies of each selected ID, and delegates placement. Other inventory fills remaining available spaces.
4. **Constrained placement with a pair bias.** `FillItems` (`0x06003e1a`) gathers eligible slots and can place a second matching item into an available neighbor. `CanBingoPut` (`0x06003e17`) passes `BingoRate` to a probability helper. The pair branch also checks that the group has at most one existing matching item.
5. **Avoiding pre-completed triples.** `GetRandomCanPutSlot` (`0x06003b1b`) rejects a group already containing two spawn-eligible items of the proposed ID; its predicate is `0x060057ea`. This favors pairs with their third member elsewhere.
6. **Hidden-group filling.** `FillOtherGroups` (`0x06003e77`) increments layer indices and fills/checks layers while inventory remains, with a loop guard. Eligibility respects each container's starting group and initial-fill exclusion.

This establishes the pipeline, not bit-exact weights, refresh branches, difficulty adjustment, or all special modes. It does not establish original-level solver certification: `GameLevelMatchSort.CanCheckDeadLock` (`0x06004074`) directly returns false. Drop-sort has a distinct playability path.

## Scoring and timer

`GameLevelInfo.UpdateInfoWhenRemoveItems` (`0x06003f53`) increments combo count, reads the combo configuration, resets its duration, and adds points. `AddPoints` (`0x06003f55`) adds `floor(configuredPoints × addPointsRatio)` for positive input. The first five shipped combo rows use durations 20, 15, 14, 13, 10 and points 1, 2, 2, 2, 3. A different fixed score per triple is an original design decision, not a recovered formula. Player-specific timer/difficulty branches were not exhaustively reconstructed.

## Reproduction and limitations

The original game has no dependency on these analysis packages. In a separate analysis environment:

```sh
python3 -m pip install UnityPy dnfile dncil
python3 tools/inspect_sorting_package.py /absolute/path/to/Sortime.xapk --out /absolute/path/outside-this-project/sortime-analysis
```

The independently authored script never launches the APK or assembly. It writes hashes, table statistics, layouts, symbol-resolved gameplay IL, a method index, and decode errors. It refuses to write extracted output inside the game project. The original analysis used UnityPy 1.25.4, dnfile 0.18.0, and dncil 1.0.2. The restored script was successfully rerun against the same XAPK: 633 layouts, 2,716 indexed gameplay/nested methods, zero method-body decode errors, matching DLL digest, and the table counts shown above. Indexing and decoding every method in this subset does not imply every method's behavior was manually audited.

With an installed REA CLI, repeat its separate metadata operation:

```sh
rea inspect-managed-artifact /absolute/path/to/sortime-analysis/extracted/Hotfix.dll --json
```

The Python script's generic-type display is intentionally limited; a full decompiler can improve signature readability. Native IL2CPP behavior, live remote configuration, Android gestures/animation timing, server state, and exhaustive special-mode behavior remain outside the verified scope.

Shelf & Sprout is an original interpretation of the verified core loop with its own content, visuals, scoring, assists, and balance. Similar mechanics do not imply complete behavioral parity or a recovered Unity project. Keep extracted proprietary data and IL outside the game's distribution.
