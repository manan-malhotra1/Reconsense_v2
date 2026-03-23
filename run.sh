#!/bin/bash
# ReconSense – build and run frontend + backend on different ports.
# Backend: 3001, Frontend: 3000 (serves built app and proxies /api to backend).
# Usage: ./run.sh [build|start|start:all|dev|stop]

set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

BACKEND_PORT="${BACKEND_PORT:-3001}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"

cmd="${1:-start:all}"

case "$cmd" in
  build)
    echo "== Installing root deps =="
    npm install
    echo "== Installing and building frontend =="
    npm run build:frontend
    echo "== Installing backend deps =="
    npm run build:backend
    echo "Done. Run: ./run.sh start  or  npm run start"
    ;;
  start)
    echo "== Starting app (backend $BACKEND_PORT, frontend $FRONTEND_PORT) =="
    export BACKEND_PORT FRONTEND_PORT
    npm run start
    ;;
  start:all)
    echo "== Build and start =="
    npm install
    npm run build:frontend
    npm run build:backend
    export BACKEND_PORT FRONTEND_PORT
    npm run start
    ;;
  dev)
    echo "== Dev mode: backend $BACKEND_PORT, frontend dev server =="
    npm install
    npm run build:backend
    npm run dev
    ;;
  stop)
    echo "== Stopping servers on ports $BACKEND_PORT and $FRONTEND_PORT =="
    stop_port() {
      local port=$1
      local pids
      pids=$(lsof -ti ":$port" 2>/dev/null) || true
      if [ -n "$pids" ]; then
        echo "$pids" | xargs kill -9 2>/dev/null || true
        echo "Stopped process(es) on port $port"
      else
        echo "No process on port $port"
      fi
    }
    set +e
    stop_port "$BACKEND_PORT"
    stop_port "$FRONTEND_PORT"
    set -e
    echo "Done."
    ;;
  *)
    echo "Usage: $0 {build|start|start:all|dev|stop}" 1>&2
    echo "  build      - install deps and compile frontend" 1>&2
    echo "  start      - serve app (needs build first; backend 3001, frontend 3000)" 1>&2
    echo "  start:all  - build then start (default)" 1>&2
    echo "  dev        - run backend + frontend dev servers" 1>&2
    echo "  stop       - stop backend and frontend servers on their ports" 1>&2
    exit 1
    ;;
esac
