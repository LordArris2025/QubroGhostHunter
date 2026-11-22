#!/usr/bin/env bash
# PreToolUse guard for .kiro/steering/, run by the hook in .kiro/hooks/protect-steering.json.
# Kiro IDE hook contract (kiro.dev/docs/hooks): the event JSON arrives on STDIN; exit 0 lets the
# tool run; exit 2 blocks it and sends STDERR to the agent.
#
# Owner's rule: steering docs are never changed without asking first. The agent must stop and ask
# in the chat. Only the owner approves, by running this in a terminal (valid for 15 minutes):
#   touch owner/steering-unlock
# owner/ is in .gitignore, so the unlock file never reaches GitHub. Agents must never create it.

input=$(cat)
# Proof that Kiro really calls this script: one line per call, outside the repository.
# Kiro's own log has no hook-run lines, so this file is the evidence. Set STEERING_GUARD_LOG to move it.
log="${STEERING_GUARD_LOG:-${TMPDIR:-/tmp}/qubro-protect-steering.log}"
name=$(printf '%s' "$input" | sed -n 's/.*"tool_name" *: *"\([^"]*\)".*/\1/p' | head -n 1)
printf '%s called tool=%s bytes=%s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "${name:-unknown}" "${#input}" >> "$log" 2>/dev/null
case "$input" in
  *.kiro/steering/*) ;;
  *) exit 0 ;;
esac

unlock="${STEERING_UNLOCK:-owner/steering-unlock}"
if [ -f "$unlock" ] && [ -z "$(find "$unlock" -mmin +15 2>/dev/null)" ]; then
  exit 0
fi

echo "BLOCKED by protect-steering: this tool call targets .kiro/steering/. The owner requires being asked before any steering change. Stop and ask the owner in the chat. Only the owner can approve, by running 'touch owner/steering-unlock' (valid 15 minutes). Do not create that file yourself. To only read a steering file, use the read tool, not the shell." >&2
exit 2
