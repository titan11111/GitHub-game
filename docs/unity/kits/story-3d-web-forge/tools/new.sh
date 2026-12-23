#!/bin/bash
# 新しい作品を作る。 bash new.sh <作品フォルダ>   すでにあるフォルダには書かない
set -e; here="$(cd "$(dirname "$0")/.." && pwd)"; [ -n "$1" ] || { echo "使い方: bash new.sh <作品フォルダ>"; exit 1; }; [ -e "$1" ] && { echo "すでにある: $1"; exit 1; }
cp -r "$here/template" "$1"; cp "$here/references/SPEC_template.md" "$1/SPEC.md"; printf '# 学んだこと\n\n- （内容）【確認した範囲】\n' > "$1/LEARNINGS.md"; echo "できた: $1 → 次は story.js と SPEC.md を書く"
