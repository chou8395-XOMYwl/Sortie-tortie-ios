# Sortie-Tortie v7.15.1 — Xcode and iPhone first run

Use this file for the **iOS-prepared working copy**. The game itself is still v7.15.1 with 14 habitats, 1,120 levels, 140 rescues, original audio/art, story, star shop, and the same save format. This source has **not** yet been compiled, signed, or installed on an iPhone. Keep the original published-source handoff ZIP untouched as your rollback copy.

## What you need

- Mac with a supported macOS release and **Xcode 26 or newer**, including Xcode Command Line Tools
- **Node.js 22 or newer** and npm
- Your iPhone and a data-capable USB/USB-C cable (or configured wireless device connection)
- Your own Apple Account for local signing; an **Apple Developer Program membership** for TestFlight and App Store upload

No CocoaPods setup is required: this Xcode project uses Swift Package Manager. **Do not run `npx cap add ios`.** The existing `ios/` includes custom native code.

## First: collect versions on the Mac

In Terminal:

```sh
sw_vers -productVersion
xcodebuild -version
node --version
npm --version
xcode-select -p
```

If `xcodebuild` points to Command Line Tools rather than Xcode, select Xcode in **Xcode → Settings → Locations → Command Line Tools**, or configure the full Xcode developer directory on your own Mac.

## Unzip and prepare the game

1. Extract this ZIP and locate the folder named **project**.
2. Open Terminal, type `cd ` (with a space), drag the **project** folder into the Terminal window to insert its exact path, and press Return.
3. Run these commands in order:

```sh
npm ci
npm run sync:ios
npm run test:ios
npm run open:ios
```

`npm ci` installs dependency versions from the included lockfile. `sync:ios` regenerates `native-web/`, bundles `native/bootstrap.js`, and copies the app into `ios/App/App/public/`. You should not edit those generated folders. The source is in `web/`, `native/`, and `ios/`.

If you prefer, `Setup-iOS.command` runs the install/sync/open commands after verifying the tools.

## First simulator run in Xcode

1. Xcode should open the existing **ios/App/App.xcodeproj**. If not, open that file from Finder.
2. Let Swift packages finish resolving. Select the **App** scheme/target (not `CapApp-SPM`).
3. In **Signing & Capabilities**, enable **Automatically manage signing**, then select your own Team. If Xcode says `com.sortietortie.game` is unavailable, change the Bundle Identifier to a unique ID you control, and update `project/capacitor.config.json` `appId` to match **before distributing**. Once chosen for a released native app, keep it stable.
4. Select a recent **iPhone Simulator** in the top toolbar, then choose **Product → Run** (`⌘R`).
5. Watch for offline launch, working menus, level 1, rescue journal, audio controls, and an actual completed puzzle. If compilation fails, copy **the first red error and its details**, not your Apple Account credentials.

## Then run on your iPhone

1. Connect and unlock your iPhone, and tap **Trust** if prompted.
2. In iPhone Settings → Privacy & Security → **Developer Mode**, enable it if Xcode/iOS requests it; restart and confirm when prompted.
3. In Xcode, select your iPhone as the run destination, verify your Team and bundle ID, and press **Run**.
4. Approve any signing/trust prompts on your devices. Your Apple Account and signing certificates stay on your Mac.
5. Play at least one entire level. Then test the opening/rescue animations, shop, movement of vertical/horizontal belts, audio on mute/unmute, home indicator/safe areas, and save/force quit/relaunch behavior.

### Save transfer (important)

A Safari/Home Screen game save does **not** automatically become a native app save. First use **Save & Transfer → Create progress code** in the existing website. Keep the code private, then paste/import it through **Save & Transfer** inside the iPhone app. Confirm stars, unlocked levels, Tortie's appearance, shop purchases, and rescue journal. Import replaces, rather than merges, native progress. The in-progress board may restart. **Do not uninstall either app until the save migration is verified.**

## Real iPhone acceptance checks

- [ ] App launches from airplane mode after initial install; home, maps and all 14 habitat themes load without network
- [ ] Opening scene: Pause, Resume, Next, Skip; music starts only with expected iOS interaction behavior
- [ ] Music and animal/match sounds audible; silent switch, volume, headphones, calls/interruptions, background/foreground, lock/unlock behave sensibly
- [ ] Level 1 completes, gives stars and advances; replay preserves best result; hard deadline is understandable
- [ ] Level with moving belts supports touch drag, invalid drag return, ongoing belt movement and pause of belts
- [ ] Portrait fits small and large phones, with no dead bottom strip; journal scrolls, while puzzle board does not
- [ ] Character customization, star-shop earned currency, purchases and outfit selection persist after force quit/relaunch
- [ ] Export/import safely restores progress; test update-over-installed-build without uninstalling
- [ ] Reduce Motion, Dynamic Type, VoiceOver and contrast tested; no text is obscured by buttons or home indicator
- [ ] No app crash and no significant warnings in Xcode device logs

## TestFlight after successful device testing

1. Confirm your paid Apple Developer Program membership, current agreements, bundle ID, iPhone-only target, signing Team, version **7.15.1** and build **2** (increase the build number for subsequent uploads).
2. In App Store Connect, create the iOS app record with the **same bundle ID**, name, SKU, and primary language.
3. Check the final native binary and third-party SDKs for `PrivacyInfo.xcprivacy`, required-reason API use, third-party tracking, and data collection before completing App Privacy. No privacy declarations have been invented in this working copy.
4. In Xcode choose an archive destination (e.g., **Any iOS Device (arm64)**), then **Product → Archive**. Open **Window → Organizer**, select the archive, and choose **Validate App** or **Distribute App → TestFlight & App Store** (Xcode UI wording varies).
5. Upload the archive; after processing, enable internal TestFlight testing. External testers may require Beta App Review. Install the TestFlight build on your iPhone and repeat the real-device checks.
6. For App Store submission, supply real screenshots from supported iPhone sizes, description, keywords, category, current age-rating answers, support URL, privacy-policy URL, export-compliance answers, review notes, and pricing/availability. This build uses **earned-star cosmetics** rather than real-money purchases.
7. Select the vetted build and submit for App Review. Apple determines approval.

## Known blockers / what this environment did not verify

- macOS/Xcode are not available here; no successful Swift compilation, signing, IPA or TestFlight upload is claimed.
- npm registry access failed here (`EAI_AGAIN`), so `node_modules`, `native-web/`, and `ios/App/App/public/` are intentionally not bundled and must be generated by `npm ci` and `npm run sync:ios` on your Mac.
- The native background is now `#e5edce` to match the green bottom safe area; **visually verify it on iPhone**.
- Native iPad support is disabled pending actual iPad testing. iPhone portrait only is the intended first target.
- Apple privacy-manifest requirements, current dependency manifests, App Store metadata, and rights review require verification on the built native artifact.

**Source and maintenance:** `web/` is editable, `ios/` is the Xcode app, `native/` contains the native JavaScript bridge. Do not use old v7.0/5.9.0 release notes as the authoritative version guide. Do not upload the original owner source ZIP or signing credentials to a public host.
