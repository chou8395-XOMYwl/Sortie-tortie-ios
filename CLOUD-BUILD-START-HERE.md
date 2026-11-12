# Sortie-Tortie v7.15.1 — build iOS entirely in the cloud

## Purpose

This repository includes the EXISTING Capacitor 8.6 + Swift Package Manager iOS project. No recreation or `npx cap add ios` is necessary. You **do not need to install Xcode on your personal computer** to run the hosted build pipeline. The build service runs Xcode on its Macs.

This is a **configuration package**, not a completed iOS build. A cloud build has **not** been executed yet; Xcode compilation, signing, and TestFlight upload remain unverified until Codemagic runs it.

## Starting with the safest test

1. Create a **private** GitHub repository called something like `sortie-tortie-ios`. Keep it private: it contains your original game code and artwork.
2. Upload the **contents of this ZIP to the root of that repo** (not inside a `project/` subfolder). `codemagic.yaml` must be at the repository root. Do not upload Apple passwords, private API keys, `.p8` keys, certificates, provisioning profiles, or save-transfer codes.
3. Sign up or sign in at <https://codemagic.io/> and authorize access to this specific GitHub repository. Select it under **Add application**.
4. Scan for the `codemagic.yaml` configuration on your main branch.
5. Choose and manually run **`ios-simulator-check`**, the unsigned build. This installs npm packages, regenerates Capacitor resources, runs native tests, and compiles the *existing* `ios/App/App.xcodeproj` for an iPhone simulator on a cloud Mac.
6. If it fails, obtain the first meaningful compiler error and the saved `xcodebuild-simulator.log` from Codemagic. Return the log here for analysis; do not edit gameplay blindly. This is not yet an installable TestFlight build.

## After the unsigned build passes — signed TestFlight workflow

1. You need an active paid **Apple Developer Program** membership and the appropriate App Store Connect permissions. Create or choose a unique Bundle ID for this game; currently the project uses `com.sortietortie.game`. If unavailable, change it **consistently** in `capacitor.config.json`, the Xcode project's app target, and `codemagic.yaml` before any store upload.
2. In App Store Connect, create an iOS app record using that exact Bundle ID. Use version **7.15.1**. You'll later supply real screenshots, app privacy answers, rating, support/privacy URLs, and review notes.
3. Under Codemagic team integrations, add an Apple Developer Portal / App Store Connect integration named **`sortie-tortie-apple`**, and configure automatic iOS distribution certificate and provisioning-profile management. The YAML uses `ios_signing.distribution_type: app_store` for the signed workflow.
4. Create a dedicated App Store Connect API key with permissions for this operation and enter it **in Codemagic's secure integration interface only**, not here in chat or in Git. No Apple ID password should be committed or sent to ChatGPT.
5. Manually run **`ios-testflight`** after signing setup is complete. It uses a unique cloud build number, builds a signed `.ipa`, and uploads it to TestFlight. The workflow has **`submit_to_app_store: false`** — it does not publicly release anything.
6. Wait for Apple's build processing. Add yourself as an internal TestFlight tester under App Store Connect. Open the TestFlight invitation on your iPhone and install the app through TestFlight.
7. Test offline startup, all habitats, scene animations, music and sound interruptions, touch/drag, belts, stars, purchases with **earned** stars, save/relaunch, journal, and export/import of web save. Only after real testing should you consider App Store review.

## Practical boundaries

- Codemagic is a third-party cloud build provider; usage may be billed or limited according to its current plan.
- Cloud builds and TestFlight can replace most personal Xcode steps. Cloud simulators still **cannot prove** the quality of music, touch controls, haptics, or safe areas on your real iPhone. Physical testing is still needed.
- App Store approval is Apple's decision, not something guaranteed by a successful build.
- This repository includes no Apple credentials or secrets. Protect your private project and any signing assets in Apple's and Codemagic's systems.
- User's existing website save will not automatically transfer to a native app. Use the game's **Save & Transfer** function and privately import the code on-device. Do not uninstall the existing game until verified.

## Source-of-truth paths

- `web/` — full game source and local assets
- `native/` — JavaScript bridge layer
- `ios/App/App.xcodeproj` — **existing** native iOS project
- `tools/prepare-ios.mjs` — native bundle generator
- `capacitor.config.json` — app ID and offline native settings
- `codemagic.yaml` — two cloud workflows

## Notes and references

This configuration follows Codemagic's [Capacitor/iOS guide](https://docs.codemagic.io/yaml-quick-start/building-an-ionic-app/), [first signed build guide](https://docs.codemagic.io/yaml-quick-start/first-signed-build/), and [Apple integration guidance](https://help.codemagic.io/articles/5621287374-can-i-use-an-app-store-connect-api-key-with-codemagic-for-ios-code-signing-and-testflight-uploads). The first build may reveal macOS-only errors; bring those logs back for fixes.
