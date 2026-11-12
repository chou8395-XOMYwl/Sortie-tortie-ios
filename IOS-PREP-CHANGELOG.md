# Sortie-Tortie 7.15.1 — iOS preparation changes

This working copy derives from the exact published v7.15.1 source commit
`c28a31213d7a99ff44a984c9811cacef01312613`.
It is not a new web release and is not signed, archived or uploaded.
The separately uploaded v7.15.1 handoff ZIP is the immutable rollback baseline.

1. Align package.json and package-lock root package version to 7.15.1. No dependency versions changed.
2. Set Xcode MARKETING_VERSION=7.15.1 and CURRENT_PROJECT_VERSION=2 in Debug and Release.
3. Restrict TARGETED_DEVICE_FAMILY to iPhone (`1`) until iPad testing is performed.
4. Change native backing color from cream to `#e5edce`, matching the web root's bottom-safe-area background. This still needs visual testing on a physical iPhone.
5. Use the existing `SortieViewController` subclass in SceneDelegate so its no-bounce scroll configuration applies.
6. Remove historical audit .md, the large standalone playable HTML and downloads.html from the *generated native web bundle*, while leaving editable web/ source untouched. Remove the now-dead Downloads footer only in native-generated index.html.
7. Update historical native tests to check 14 habitat MP3s and reject unlock level 1121 rather than level 999.
8. Add first-run and TestFlight/App Store checklist. No gameplay, music, rescue, star shop, or save-schema changes.

Remaining validation: macOS npm ci + Capacitor sync, Swift package resolution, Xcode device/simulator build and archive, actual iPhone visual/audio/saves testing, privacy manifest and SDK audit, signing, metadata and screenshots. Do not assert a successful iOS build until Xcode has compiled it.
