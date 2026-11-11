# One-time source import — Sortie-Tortie v7.15.1

The repository is PRIVATE. The complete game source has **not been imported yet**.

## From iPhone or a computer

1. Download the file named `Sortie-Tortie-v7.15.1-Cloud-iOS-Build-Repo.zip` from the ChatGPT conversation.
2. Open **Add file → Upload files** in this repository, or visit [the upload page](https://github.com/chou8395-XOMYwl/Sortie-tortie-ios/upload/main).
3. Select the ZIP **as-is**. Do not unzip it or put it inside another folder.
4. Keep the exact filename, ensure you are uploading to the root of `main`, and click **Commit changes**.
5. Open [GitHub Actions](https://github.com/chou8395-XOMYwl/Sortie-tortie-ios/actions/workflows/import-and-check-ios.yml). The automatic workflow should:
   - verify that the 16 MB ZIP matches the expected SHA-256,
   - unpack all 237 game files, commit them to this private repository and remove the ZIP,
   - start the unsigned Xcode iOS simulator build on a cloud Mac,
   - store compilation logs and the .app as workflow artifacts.

If the upload button is missing on an iPhone, open GitHub in Safari and select **Request Desktop Website**.

## Security and costs

- Never upload Apple account credentials, signing keys or save-transfer codes.
- This is an **unsigned simulator build**, not TestFlight or an App Store release.
- GitHub Actions consumes account compute minutes; review the account's allowance/billing settings before uploading.
- The workflow does not publish the game or change your hosted website.
- If the build fails, open the run's first error and return the log to ChatGPT to help repair the native build.
