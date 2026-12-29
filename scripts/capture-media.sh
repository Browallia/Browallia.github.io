#!/usr/bin/env bash
set -euo pipefail

site_root=$(cd "$(dirname "$0")/.." && pwd)
agent_source=$(realpath "${NEKO_SOURCE:-$site_root/../neko-agent}")
playwright_path=$(realpath "${PLAYWRIGHT_PATH:-$agent_source/frontend/node_modules/playwright}")
browser_path=$(realpath "${PLAYWRIGHT_BROWSERS_PATH:-${XDG_CACHE_HOME:-$HOME/.cache}/ms-playwright}")
capture_python=$(realpath --no-symlinks "${NEKO_PYTHON:-$agent_source/.venv/bin/python}")
capture_ffmpeg=$(realpath "$(command -v "${FFMPEG:-ffmpeg}")")
mode=${1:-all}

case "$mode" in
  all|shots|videos) ;;
  *) echo 'Usage: scripts/capture-media.sh [all|shots|videos]' >&2; exit 2 ;;
esac

command -v bwrap >/dev/null
mkdir -p "$site_root/test-results"
scratch=$(mktemp -d "$site_root/test-results/neko-capture-XXXXXX")
trap 'rm -rf "$scratch"' EXIT
mkdir -p "$scratch/source" "$scratch/home" "$scratch/tmp"
git -C "$agent_source" archive v1.8.2 | tar -xf - -C "$scratch/source"
mkdir "$scratch/source/frontend/node_modules"
# Vite writes temporary build files under node_modules. Point dependencies at the
# prepared install and give the build its own writable directory.
for dependency in "$agent_source"/frontend/node_modules/* "$agent_source"/frontend/node_modules/.bin; do
  ln -s "$dependency" "$scratch/source/frontend/node_modules/"
done
capture_dir="$site_root/test-results/${scratch##*/}"

# Isolate outbound traffic and place the real Neko home behind an empty mount.
bwrap --unshare-net --die-with-parent --ro-bind / / \
  --tmpfs "$HOME/.personal-agent" --tmpfs /tmp --dev /dev --proc /proc \
  --bind "$site_root" "$site_root" --chdir "$site_root" \
  --clearenv --setenv PATH "$PATH" --setenv LANG C.UTF-8 \
  --setenv DEMO_ONLY "${DEMO_ONLY:-}" --setenv NEKO_PALETTE "${NEKO_PALETTE:-ink}" \
  --setenv HOME "$capture_dir/home" --setenv TMPDIR "$capture_dir/tmp" \
  --setenv XDG_CACHE_HOME "$capture_dir/home/cache" \
  --setenv XDG_CONFIG_HOME "$capture_dir/home/config" \
  --setenv XDG_DATA_HOME "$capture_dir/home/share" --setenv NPM_CONFIG_USERCONFIG /dev/null \
  --setenv PLAYWRIGHT_PATH "$playwright_path" --setenv PLAYWRIGHT_BROWSERS_PATH "$browser_path" \
  --setenv FFMPEG "$capture_ffmpeg" \
  bash -euo pipefail -c '
    capture_dir=$1
    capture_python=$2
    mode=$3
    port=8721
    export NEKO_ORIGIN="http://127.0.0.1:$port"

    npm --prefix "$capture_dir/source/frontend" run build >"$capture_dir/build.log" 2>&1 ||
      { cat "$capture_dir/build.log"; exit 1; }
    (
      cd "$capture_dir/source"
      exec env -i HOME="$HOME" TMPDIR="$TMPDIR" XDG_CONFIG_HOME="$XDG_CONFIG_HOME" XDG_CACHE_HOME="$XDG_CACHE_HOME" \
        PERSONAL_AGENT_HOME="$HOME/data" PATH=/usr/bin:/bin LANG=C.UTF-8 NEKO_UPDATE_ENABLED=0 PORT="$port" \
        "$capture_python" -B -m uvicorn backend.app:app --host 127.0.0.1 --port "$port"
    ) >"$capture_dir/server.log" 2>&1 &
    server=$!
    trap '\''kill "$server" 2>/dev/null || true; wait "$server" 2>/dev/null || true'\'' EXIT
    for attempt in {1..80}; do
      if curl -fsS "$NEKO_ORIGIN/api/version" >"$capture_dir/version.json" 2>/dev/null; then break; fi
      sleep 0.25
    done
    if ! grep -q "\"current_version\":\"1.8.2\"" "$capture_dir/version.json"; then
      cat "$capture_dir/server.log"
      exit 1
    fi
    if [[ $mode != videos ]]; then node scripts/capture-shots.mjs; fi
    if [[ $mode != shots ]]; then node scripts/record-demos.mjs; fi
  ' capture "$capture_dir" "$capture_python" "$mode"
