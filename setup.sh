#!/bin/bash
# Installs dependencies and downloads the voice model (~120 MB). Safe to run repeatedly.
set -e
cd "$(dirname "$0")"
pip install -q kokoro-onnx soundfile scipy numpy pillow pycairo 2>/dev/null || pip install -q --break-system-packages kokoro-onnx soundfile scipy numpy pillow pycairo
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg fonts-dejavu-core)
mkdir -p models
U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s models/kokoro.onnx ] || curl -sSL -o models/kokoro.onnx $U/kokoro-v1.0.int8.onnx
[ -s models/voices.bin ] || curl -sSL -o models/voices.bin $U/voices-v1.0.bin
echo "setup ok"
