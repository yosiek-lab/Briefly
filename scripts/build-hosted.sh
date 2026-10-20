#!/usr/bin/env bash
# Build the copy that is published as a Claude artifact: hash routes (#admin, #user.<id>),
# relative base, and public URLs rewritten to relative paths (the artifact lives under a sub-path).
set -euo pipefail
out="${1:-dist-hosted}"
rm -rf "$out"
VITE_HASH_ROUTES=1 npx vite build --config vite.static.config.ts --outDir "$out" --base ./
node scripts/relativize-hosted.mjs "$out"
