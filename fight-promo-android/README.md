# Fight Promo Studio for Android

A small native shell around `../fight-promo-studio`. Everything is bundled, so it works offline.

To build: run `./sync.sh`, copy this folder somewhere outside the repo, add an `.easignore`, and run
`EAS_NO_VCS=1 eas build -p android --profile preview` there. The signing key lives in the Expo account.
Raise `versionCode` in `android/app/build.gradle` for each update.
