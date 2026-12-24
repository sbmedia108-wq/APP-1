#!/bin/sh
# Rebuilds the map and the Studio file, then runs both tests. Needs rojo and lune on the PATH.
set -e
cd "$(dirname "$0")"
lune run map/build
lune run map/obby
rojo build -o build/OneMillionCookies.rbxlx
lune run tests/rules
lune run tests/playtest
lune run tests/playtest 3d
