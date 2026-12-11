#!/usr/bin/env bash
# tools/make-icons.sh: draws the app icons (icons/*.png, favicon) from the header's Språkvind logo mark
# (the speech bubble in index.html .wlogo: dark red #7a2a12 strokes on gold #f2b134, as in the black header). Needs rsvg-convert (librsvg).
#   bash tools/make-icons.sh
set -euo pipefail
cd "$(dirname "$0")/.."
GLYPH='<path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V16.5h-2A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M8.5 9.2q1.2-1 2.4 0t2.4 0"/><path d="M8.5 13.5V11.6q3.5-1 7 0v1.9"/>'
# $1 = scale of the 24-unit glyph on a 512 canvas, $2 = corner radius of the coral square (0 = full bleed)
svg() {
  local s=$1 rx=$2
  local tx ty
  tx=$(python3 -c "print(256-12*$s)"); ty=$(python3 -c "print(256-12.75*$s)")
  printf '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="%s" fill="#f2b134"/><g transform="translate(%s %s) scale(%s)" fill="none" stroke="#7a2a12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>' "$rx" "$tx" "$ty" "$s" "$GLYPH"
}
svg 15 112 > icons/icon.svg          # "any": rounded square, like the header logo
svg 12 0 > icons/maskable.svg        # maskable: full bleed, glyph inside the 80% safe zone
svg 15 0 > icons/apple.svg           # iOS rounds the corners itself and doesn't allow transparency
rsvg-convert -w 192 -h 192 icons/icon.svg -o icons/icon-192.png
rsvg-convert -w 512 -h 512 icons/icon.svg -o icons/icon-512.png
rsvg-convert -w 512 -h 512 icons/maskable.svg -o icons/maskable-512.png
rsvg-convert -w 180 -h 180 icons/apple.svg -o icons/apple-touch-icon.png
rsvg-convert -w 32 -h 32 icons/icon.svg -o icons/favicon-32.png
rm icons/maskable.svg icons/apple.svg
echo "icons: $(ls icons | tr '\n' ' ')"
