#!/usr/bin/env bash
# Re-records docs/assets/svelte-cli-demo.gif and .mp4 from a real run of the
# published CLI (`npx shad-table@latest`) in a fresh SvelteKit 5 project.
#
#   bash docs/assets/record-svelte-cli-demo.sh
#
# Needs: node, npm, npx, vhs, ttyd, ffmpeg, ffprobe, curl (gifsicle is optional,
# used only when the GIF is over 5 MB). It does not touch your repo besides
# writing svelte-cli-demo.gif and svelte-cli-demo.mp4 next to this script.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK="${WORK:-$(mktemp -d)}"
SITE="${SHAD_TABLE_SITE:-https://www.shad-table.dev}"
SB_PID=""
trap '[ -n "$SB_PID" ] && kill "$SB_PID" 2>/dev/null || true' EXIT

need() { command -v "$1" >/dev/null 2>&1 || { echo "Missing tool: $1" >&2; exit 1; }; }
for tool in node npm npx vhs ttyd ffmpeg ffprobe curl; do need "$tool"; done

echo "== 0. Preconditions: the published CLI and the deployed registry =="
# If any of these fail, stop. Do not point the CLI at a local copy.
for path in \
  /r/data-table-svelte.json \
  /r/svelte-data-table.json \
  /r/stories/data-table-story-svelte.json; do
  code="$(curl -sS -o /dev/null -w '%{http_code}' "$SITE$path" || true)"
  if [ "$code" != "200" ]; then
    echo "STOP: $SITE$path returned $code. Deploy the site first." >&2
    exit 1
  fi
done
echo "Registry OK. Published CLI: shad-table@$(npm view shad-table@latest version)"

echo "== 1. Fresh SvelteKit 5 + Tailwind + shadcn-svelte, no Storybook =="
cd "$WORK"
npx --yes sv@latest create my-svelte-app --template minimal --types ts --no-add-ons --no-install
cd my-svelte-app
npm install --no-audit --no-fund
npx --yes sv@latest add 'tailwindcss=plugins:none' --no-install --no-git-check
npm install --no-audit --no-fund
# If shadcn-svelte asks a question here, answer it: this step is not recorded.
npx --yes shadcn-svelte@latest init --base-color neutral \
  --css src/routes/layout.css \
  --components-alias '$lib/components' --lib-alias '$lib' \
  --utils-alias '$lib/utils' --hooks-alias '$lib/hooks' \
  --ui-alias '$lib/components/ui'
[ ! -d .storybook ] || { echo "Project already has Storybook" >&2; exit 1; }
cd "$WORK"

echo "== 2. Record the terminal (VHS) =="
vhs "$HERE/svelte-cli-demo.tape"
[ -s term.mp4 ] || { echo "VHS wrote no term.mp4" >&2; exit 1; }

echo "== 3. Privacy check on the recorded text =="
if grep -nEi "$HOME|${USER:-nouser}|$(hostname)|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(com|net|org|io|dev|me)|192\.168\.|(^|[^0-9])10\.[0-9]+\.[0-9]+\.[0-9]+" term.txt; then
  echo "STOP: personal paths, names or addresses appear in the recording (lines above)." >&2
  exit 1
fi
echo "No personal paths, usernames, emails or LAN addresses found."

echo "== 4. Storybook + Playwright (browser part) =="
cd "$WORK/my-svelte-app"
npm run storybook > "$WORK/storybook.log" 2>&1 &
SB_PID=$!
for _ in $(seq 1 120); do
  curl -fsS http://localhost:6006/index.json >/dev/null 2>&1 && break
  sleep 1
done
curl -fsS http://localhost:6006/index.json >/dev/null || {
  echo "Storybook did not start. See $WORK/storybook.log" >&2
  exit 1
}
mkdir -p "$WORK/pw" && cd "$WORK/pw"
[ -f package.json ] || npm init -y >/dev/null
npm install --no-audit --no-fund playwright >/dev/null
npx playwright install chromium
cp "$HERE/capture-storybook.mjs" .
node capture-storybook.mjs "$WORK/browser.webm"
kill "$SB_PID" 2>/dev/null || true
SB_PID=""

echo "== 5. Join terminal + browser, export MP4 and GIF =="
cd "$WORK"
TRIM="$(cat browser.webm.trim)"
ffmpeg -hide_banner -loglevel error -y \
  -i term.mp4 -ss "$TRIM" -i browser.webm \
  -filter_complex "[0:v]fps=15,scale=1000:600:flags=lanczos,setsar=1,format=yuv420p[a];[1:v]fps=15,scale=1000:600:flags=lanczos,setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -c:v libx264 -crf 20 -preset veryfast -t 30 -movflags +faststart \
  "$HERE/svelte-cli-demo.mp4"

ffmpeg -hide_banner -loglevel error -y -i "$HERE/svelte-cli-demo.mp4" \
  -vf "fps=12,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
  -loop 0 "$HERE/svelte-cli-demo.gif"

limit=$((5 * 1024 * 1024))
size="$(wc -c < "$HERE/svelte-cli-demo.gif")"
if [ "$size" -gt "$limit" ]; then
  if command -v gifsicle >/dev/null 2>&1; then
    gifsicle -O3 --lossy=40 "$HERE/svelte-cli-demo.gif" -o "$HERE/svelte-cli-demo.gif"
  else
    echo "GIF is over 5 MB and gifsicle is not installed." >&2
  fi
fi

echo "== Done =="
for f in svelte-cli-demo.gif svelte-cli-demo.mp4; do
  printf '%s  %s bytes\n' "$f" "$(wc -c < "$HERE/$f")"
done
printf 'MP4 duration: %.1f s\n' "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$HERE/svelte-cli-demo.mp4")"
echo "Open a few frames to check that text is readable and no line is cut off."
echo "Scratch project and logs: $WORK"
