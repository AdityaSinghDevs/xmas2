#!/bin/sh
# usage: sh tools/save.sh 111 "what changed"   (run from the project root)
set -e
for f in $(find src -name '*.js'); do node --check "$f"; done
echo "- v$1: $2" >> docs/HANDOFF.md
mkdir -p /mnt/user-data/outputs
rm -f /mnt/user-data/outputs/xmas_v$1.zip
zip -qr /mnt/user-data/outputs/xmas_v$1.zip . -x 'node_modules/*' 'dist/*' '.git/*' 'shots/*' 'art_raw/*'
ls -lh /mnt/user-data/outputs/xmas_v$1.zip
