#!/bin/sh
# Copies the studio's web files into the Android project. Run before every build.
cd "$(dirname "$0")" && rm -rf android/app/src/main/assets/www && mkdir -p android/app/src/main/assets && cp -r ../fight-promo-studio android/app/src/main/assets/www
