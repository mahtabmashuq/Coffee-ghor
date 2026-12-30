#!/bin/sh
# Renders the pot and writes the app icon, the splash pictures, the Android layers and the favicon to assets.
#   WORK=/some/empty/folder PY=/path/to/python sh assets/brand/bake/bake.sh
# PY needs bpy (Blender as a module), numpy, scipy and Pillow. About half an hour on four busy cores.
set -e
cd "$(dirname "$0")"
: "${WORK:?a folder for the renders, outside the repository}"; export WORK; PY=${PY:-python3}; mkdir -p "$WORK/raw"
$PY scene.py studio 1024 40
$PY scene.py studio 768 20 cut
$PY scene.py ember 1024 24
$PY scene.py ember 576 10 cut
$PY scene.py tinted 768 16
$PY scene.py table 1024 20
$PY finish.py
