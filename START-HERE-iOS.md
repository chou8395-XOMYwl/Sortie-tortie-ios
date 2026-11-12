# Sortie-Tortie — iPhone and iPad project

Targets iOS/iPadOS 16 or newer.

This is the prepared Capacitor 8.6 iOS source project, not a signed installable IPA. The full game, original art and 17 music tracks are bundled for offline play. Website hosting is not needed to play the installed app.

## First run on a Mac

1. Install Xcode 26 or newer from Apple, open it once and complete its setup. Install Node.js 22 or newer (Node 24 LTS is suitable).
2. Unzip this entire project into a writable folder. Keep the folder structure intact.
3. Open Terminal in that folder and run:

```sh
npm ci
npm run sync:ios
npm run open:ios
```

Or run `bash Setup-iOS.command` from that folder. It performs those commands and opens Xcode; it does not enroll you in any paid service.

4. In Xcode, select **App → Signing & Capabilities**, enable automatic signing and choose your Apple account/team. The placeholder bundle identifier is `com.sortietortie.game`. If it is unavailable, choose your own unique identifier in BOTH `capacitor.config.json` (`appId`) and Xcode's App target (`Bundle Identifier`), then sync again. Keep it stable once you begin saving real progress.
5. Select an iPhone simulator and press Run. For a physical phone, connect and trust it, enable Developer Mode when Apple requests it, select the device and press Run.

The project is `ios/App/App.xcodeproj` and uses Swift Package Manager, not CocoaPods. Xcode downloads the native Capacitor dependency; `npm ci` installs the three plugin packages referenced by the project. No signing credentials are included.

## Transfer your current game

On the updated website, open **Transfer progress** from the map or Pause. Tap **Create progress code**, then **Copy code**. Send that code to your own other device using your preferred method. In the iPhone app, open Transfer progress, paste, review the summary and choose **Replace this device's progress**.

This carries cleared levels, stars/times, unlocks, medals, Tortie appearance/name, and audio settings. The current level restarts fresh. It does not merge two saves or provide automatic cloud sync. The app keeps one local pre-import backup accessible through **Review previous progress**. Back up before deleting the app; uninstalling may remove local saves.

## Included native behavior

- Offline assets, original icon and launch image; light appearance; portrait/landscape iPhone and iPad layouts.
- Match haptics with a Pause-menu toggle (hardware-dependent).
- Native app background/foreground listener pauses active gameplay and music. Return through Keep sorting.
- Native clipboard transfer on explicit Copy/Paste taps.
- Media-volume audio session that mixes with other audio; no background-audio entitlement.
- Native rubber-band bounce disabled while normal map/dialog scrolling remains.

## Before sharing with TestFlight or App Store

Build and test on actual devices first: audio including silent switch/headphones/calls; background and resume; drag on moving belts; rotations and notches; keyboard and dialogs; saves after force quit; offline cold launch; transfer/recovery; haptics on/off. These native behaviors have not been run in an Apple simulator or on an iPhone in this Linux workspace.

For TestFlight, select your paid Apple Developer team, create the app record in App Store Connect using your bundle ID, Archive with a generic iOS device destination, and use Xcode Organizer to validate/upload. Complete Apple's agreements and required app details yourself. No account enrollment, App Store submission or public release has been performed.

For an App Store release also prepare the support/privacy URLs, app privacy declarations, age rating, screenshots and review notes. The game contains no ads, tracking SDK or game backend. Review the final binary and bundled dependency privacy manifests before making App Store disclosures. This package is a development handoff, not a claim of App Store approval.

## Updating the game

Edit `web/`, run `npm run sync:ios`, then rebuild in Xcode. The generated `native-web/` and `ios/App/App/public/` folders are overwritten by sync. Increment Xcode's build number for every TestFlight upload. Run `npm run test:ios` after sync.

Requirements references: https://capacitorjs.com/docs/getting-started/environment-setup and https://capacitorjs.com/docs/ios/spm
