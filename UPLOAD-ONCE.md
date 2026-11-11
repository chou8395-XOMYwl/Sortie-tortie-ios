# Smaller source upload for Sortie-Tortie v7.15.1

The original source is 16.3 MB. To make phone uploads easier, it has been divided into THREE normal ZIP files of about 5.4 MB each. All 237 original source files and all 14 habitat MP3 tracks are preserved without re-encoding.

**This repository must remain PRIVATE.**

## Upload using your iPhone

1. In ChatGPT, download these three files to the iPhone Files app:
   - `Sortie-Tortie-v7.15.1-Cloud-Source-Part1.zip`
   - `Sortie-Tortie-v7.15.1-Cloud-Source-Part2.zip`
   - `Sortie-Tortie-v7.15.1-Cloud-Source-Part3.zip`
2. Open [Upload files on main](https://github.com/chou8395-XOMYwl/Sortie-tortie-ios/upload/main).
3. Upload **Part1 and Part2 first**. Commit the changes.
4. Upload **Part3 last**. Commit the changes. This starts the automatic build.
5. Check [the cloud-build workflow](https://github.com/chou8395-XOMYwl/Sortie-tortie-ios/actions/workflows/import-and-check-ios.yml).

If your phone allows it, you can select all three ZIPs together and commit them in one upload.

The GitHub workflow verifies their checksums, extracts the original source into the private repository, deletes the three temporary ZIPs, then attempts to build the EXISTING iOS app on a cloud-hosted Mac without signing credentials.

**Do not unzip or rename the files.** Upload all three at the root of `main`.

## Limits

The first cloud build is unsigned and does not create a TestFlight release. No Apple Developer membership is required for this compilation check. GitHub Actions macOS minutes may count against billing or usage allowances. No changes to your live website are made.
