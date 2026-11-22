#!/usr/bin/env bash
# Checks tools/hooks/protect-steering.sh with simulated hook input. Run: bash tools/hooks/test-protect-steering.sh
# Works in a temporary folder, so the real owner/ folder is never touched.
set -u
guard="$(cd "$(dirname "$0")" && pwd)/protect-steering.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp" || exit 1
fails=0
check() { # name, expected exit code, input
  printf '%s' "$3" | bash "$guard" 2>/dev/null
  local got=$?
  if [ "$got" -eq "$2" ]; then echo "PASS  $1 (exit $got)"; else echo "FAIL  $1 (exit $got, want $2)"; fails=$((fails + 1)); fi
}
steer='{"tool":"fs_write","input":{"path":"/w/.kiro/steering/tech.md"}}'
check "steering write is blocked" 2 "$steer"
check "other file is allowed" 0 '{"tool":"fs_write","input":{"path":"/w/docs/a.md"}}'
check "shell command naming steering is blocked" 2 '{"tool":"run_command","input":{"command":"sed -i x .kiro/steering/tech.md"}}'
mkdir owner && touch owner/steering-unlock
check "steering write allowed after owner unlock" 0 "$steer"
touch -t 202601010000 owner/steering-unlock
check "unlock older than 15 minutes is ignored" 2 "$steer"
[ "$fails" -eq 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
