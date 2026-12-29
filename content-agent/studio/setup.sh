#!/usr/bin/env bash
# Run once per machine. Installs the free voice, word timing and drawing tools. No accounts or API keys.
set -euo pipefail
cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "Install ffmpeg first"; exit 1; }
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip -q install -r requirements.txt
mkdir -p models
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.int8.onnx voices-v1.0.bin; do [ -s models/$f ] || { curl -fsSL -o models/$f.part $B/$f && mv models/$f.part models/$f; }; done
node -e "try{require('playwright')}catch{require('/opt/node22/lib/node_modules/playwright')}" 2>/dev/null || { npm i --no-save playwright && npx playwright install chromium; }
echo Ready
