#!/bin/sh
# Serve the game locally (the page loads its own files, so opening index.html directly will not work).
# Then open http://localhost:8000
cd "$(dirname "$0")/.." && exec python3 -m http.server "${1:-8000}"
