#!/usr/bin/env bash
# tools/make-hp-icons.sh: draws HP's app icons (products/hp/icons/*) from the gull (js/games/gull-art.js): the white
# grown-up gull's head with its räkmacka on sky and sea (her pick "B", Dec 2026). Needs node and rsvg-convert (librsvg).
#   bash tools/make-hp-icons.sh
set -euo pipefail
cd "$(dirname "$0")/.."
D=products/hp/icons
# $1 = corner radius (0 = full bleed), $2 = the viewBox around the gull's head (wider = smaller gull)
svg() {
  node -e '
    eval(require("fs").readFileSync("js/games/gull-art.js", "utf8"));
    const [rx, vb] = process.argv.slice(1);
    const g = gullSVG({ mini: true, adult: true, mood: "smug", eq: { hold: "rakmacka" } })
      .replace(/viewBox="[^"]*"/, `viewBox="${vb}"`)
      .replace("<svg ", "<svg x=\"0\" y=\"0\" width=\"512\" height=\"512\" ");
    process.stdout.write(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><clipPath id="r"><rect width="512" height="512" rx="${rx}"/></clipPath></defs><g clip-path="url(#r)"><rect width="512" height="512" fill="#bfe2f5"/><rect y="317" width="512" height="195" fill="#4f8db3"/>${g}</g></svg>`);
  ' "$1" "$2"
}
svg 112 '118 28 104 104' > $D/icon.svg      # "any": rounded square
svg 0 '100 12 136 136' > $D/maskable.svg      # maskable: full bleed, the head inside the 80% safe zone
svg 0 '118 28 104 104' > $D/apple.svg         # iOS rounds the corners itself
rsvg-convert -w 192 -h 192 $D/icon.svg -o $D/icon-192.png
rsvg-convert -w 512 -h 512 $D/icon.svg -o $D/icon-512.png
rsvg-convert -w 512 -h 512 $D/maskable.svg -o $D/maskable-512.png
rsvg-convert -w 180 -h 180 $D/apple.svg -o $D/apple-touch-icon.png
rsvg-convert -w 32 -h 32 $D/icon.svg -o $D/favicon-32.png
rm $D/maskable.svg $D/apple.svg
echo "hp icons: $(ls $D | tr '\n' ' ')"
