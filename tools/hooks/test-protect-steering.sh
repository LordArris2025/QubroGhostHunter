#!/usr/bin/env bash
# Checks tools/hooks/protect-steering.sh with simulated hook input. Run: bash tools/hooks/test-protect-steering.sh
# Works in a temporary folder, so the real owner/ folder is never touched.
set -u
guard="$(cd "$(dirname "$0")" && pwd)/protect-steering.sh"
tmp=$(mktemp -d)
export STEERING_GUARD_LOG="$tmp/guard.log"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp" || exit 1
fails=0
check() { # name, expected exit code, input
  printf '%s' "$3" | bash "$guard" 2>/dev/null
  local got=$?
  if [ "$got" -eq "$2" ]; then echo "PASS  $1 (exit $got)"; else echo "FAIL  $1 (exit $got, want $2)"; fails=$((fails + 1)); fi
}
# Input as Kiro documents it: hook_event_name, tool_name, tool_input.
steer='{"hook_event_name":"PreToolUse","tool_name":"fs_write","tool_input":{"path":"/w/.kiro/steering/tech.md"}}'
check "steering write is blocked" 2 "$steer"
check "other file is allowed" 0 '{"hook_event_name":"PreToolUse","tool_name":"fs_write","tool_input":{"path":"/w/docs/a.md"}}'
check "shell command naming steering is blocked" 2 '{"hook_event_name":"PreToolUse","tool_name":"execute_bash","tool_input":{"command":"sed -i x .kiro/steering/tech.md"}}'
mkdir owner && touch owner/steering-unlock
check "steering write allowed after owner unlock" 0 "$steer"
touch -t 202601010000 owner/steering-unlock
check "unlock older than 15 minutes is ignored" 2 "$steer"
# Every call must leave one line in the log, with the tool name: that is the proof that Kiro ran the guard.
lines=$(wc -l < "$STEERING_GUARD_LOG" | tr -d ' ')
if [ "$lines" -eq 5 ] && grep -q 'tool=execute_bash' "$STEERING_GUARD_LOG"; then echo "PASS  every call is logged ($lines lines)"; else echo "FAIL  log has $lines lines, want 5 with tool=execute_bash"; fails=$((fails + 1)); fi
[ "$fails" -eq 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
