#!/usr/bin/env bash
# ./run.sh        stop any running server for this project, then start the dev server
# ./run.sh stop   only stop
# Log: .dev-server.log
set -u

cd "$(dirname "$0")"
ROOT="$(pwd -P)"
PORT=5173
PORTS=(5173 4173)
URL="http://localhost:${PORT}/QubroGhostHunter/"
PID_FILE=".dev-server.pid"

stop_pid() {
  local pid="$1"
  kill -0 "$pid" 2>/dev/null || return 0
  echo "Stopping process $pid"
  kill "$pid" 2>/dev/null
  for _ in 1 2 3 4 5 6; do
    kill -0 "$pid" 2>/dev/null || return 0
    sleep 0.5
  done
  echo "Process $pid did not exit, forcing"
  kill -9 "$pid" 2>/dev/null
}

# Only kills processes that belong to this project: the saved pid, or a listener
# on the dev/preview ports whose working directory is this folder.
stop_all() {
  if [ -f "$PID_FILE" ]; then
    stop_pid "$(cat "$PID_FILE")"
    rm -f "$PID_FILE"
  fi
  local port pid cwd
  for port in "${PORTS[@]}"; do
    for pid in $(lsof -ti "tcp:$port" -sTCP:LISTEN 2>/dev/null); do
      cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"
      if [ "$cwd" = "$ROOT" ]; then
        stop_pid "$pid"
      else
        echo "Port $port is used by another project (pid $pid, $cwd). Left alone."
      fi
    done
  done
}

stop_all

if [ "${1:-}" = "stop" ]; then
  echo "Stopped."
  exit 0
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  npm install || exit 1
fi

echo "Starting dev server..."
# --strictPort: fail instead of silently picking another port, so the URL stays predictable.
nohup node_modules/.bin/vite --port "$PORT" --strictPort >.dev-server.log 2>&1 &
echo $! >"$PID_FILE"

for _ in $(seq 1 30); do
  if curl -s -o /dev/null "$URL"; then
    echo "Ready: $URL"
    echo "Stop with: ./run.sh stop"
    exit 0
  fi
  kill -0 "$(cat "$PID_FILE")" 2>/dev/null || break
  sleep 0.5
done

echo "Server failed to start. Last log lines:" >&2
tail -n 20 .dev-server.log >&2
rm -f "$PID_FILE"
exit 1
