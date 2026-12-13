#!/bin/sh
set -eu
asc raster.ts --runtime stub --initialMemory 1120 --maximumMemory 1120 --noAssert -O3 -o /tmp/garden.wasm
printf 'const engine="' > dist/engine.js
base64 -w0 /tmp/garden.wasm >> dist/engine.js
printf '";\n' >> dist/engine.js
