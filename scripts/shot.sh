#!/usr/bin/env bash
# Screenshot of the running emulator -> shots/<name>.png
# Targets the emulator even when a phone is plugged in.
# Set ANDROID_SERIAL=<serial> to capture another device.
set -euo pipefail

name="${1:-}"
if [[ ! "$name" =~ ^[A-Za-z0-9._-]+$ ]]; then
  echo "usage: scripts/shot.sh <name>   (letters, digits, . _ -)" >&2
  exit 2
fi

target=(-e)
[[ -n "${ANDROID_SERIAL:-}" ]] && target=(-s "$ANDROID_SERIAL")

dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/shots"
out="$dir/$name.png"
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

adb "${target[@]}" exec-out screencap -p > "$tmp"
if [[ ! -s "$tmp" ]]; then
  echo "shot.sh: empty screenshot, is the device awake?" >&2
  exit 1
fi

mkdir -p "$dir"
cp "$tmp" "$out"
echo "$out"
