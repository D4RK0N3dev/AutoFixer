#!/usr/bin/env bash
# Claude Code Stop hook: blocks the end of a turn while the project has type errors.
# Exit 2 sends stderr back to Claude. stop_hook_active prevents an endless loop.
set -uo pipefail

input="$(cat)"
cd "${CLAUDE_PROJECT_DIR:-$(dirname "${BASH_SOURCE[0]}")/..}" || exit 0

# Nothing to check before the dependencies are installed (fresh clone).
[[ -x node_modules/.bin/tsc ]] || exit 0

if output="$(node_modules/.bin/tsc --noEmit --pretty false 2>&1)"; then
  exit 0
fi

if [[ "$(jq -r '.stop_hook_active // false' <<<"$input")" == "true" ]]; then
  jq -n '{systemMessage: "Typecheck still fails after one retry. Run: npx tsc --noEmit"}'
  exit 0
fi

{
  echo "Typecheck failed. Fix these errors before finishing:"
  head -n 30 <<<"$output"
} >&2
exit 2
