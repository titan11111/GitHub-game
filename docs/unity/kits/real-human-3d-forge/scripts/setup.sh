#!/bin/bash
# 1回だけ実行。Blender(bpy)と、CC0の人体・服・髪データを用意する。使い方: HUMAN_PROJ=作業フォルダ bash setup.sh
set -e
P="${HUMAN_PROJ:-$PWD}"; mkdir -p "$P/data"
python3 -c "import bpy" 2>/dev/null || pip install --break-system-packages bpy
python3 -c "import cv2,scipy,numpy" 2>/dev/null || pip install --break-system-packages opencv-python-headless scipy numpy
if [ ! -d "$P/data/package/assets" ]; then cd "$P/data"; npm pack ara3d-data@1.4.0 --silent; tar xzf ara3d-data-1.4.0.tgz; rm -f ara3d-data-1.4.0.tgz; fi
echo "準備OK: $P"
