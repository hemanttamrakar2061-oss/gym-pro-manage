#!/usr/bin/env bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

# ── colours ────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
info()    { echo -e "${CYAN}[gym]${NC} $*"; }
success() { echo -e "${GREEN}[gym]${NC} $*"; }
warn()    { echo -e "${YELLOW}[gym]${NC} $*"; }
die()     { echo -e "${RED}[gym] ERROR:${NC} $*" >&2; exit 1; }

# ── check node/npm ─────────────────────────────────────────────────────────
command -v node >/dev/null 2>&1 || die "Node.js not found. Install from https://nodejs.org"
command -v npm  >/dev/null 2>&1 || die "npm not found."
NODE_VER=$(node -e "process.stdout.write(process.versions.node)")
info "Node $NODE_VER"

# ── parse args ─────────────────────────────────────────────────────────────
MODE="${1:-dev}"   # dev | build | seed | test | stop

cleanup() {
  info "Shutting down..."
  [ -n "$BACKEND_PID"  ] && kill "$BACKEND_PID"  2>/dev/null
  [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null
  exit 0
}
trap cleanup INT TERM

# ── install dependencies ────────────────────────────────────────────────────
install_deps() {
  info "Installing backend dependencies..."
  (cd "$BACKEND"  && npm install --silent)
  info "Installing frontend dependencies..."
  (cd "$FRONTEND" && npm install --silent)
  success "Dependencies installed."
}

# ── seed database ───────────────────────────────────────────────────────────
seed_db() {
  info "Seeding database..."
  (cd "$BACKEND" && npm run seed)
  success "Database seeded."
}

# ── check .env ──────────────────────────────────────────────────────────────
if [ ! -f "$BACKEND/.env" ]; then
  warn ".env not found in backend/ — creating default..."
  cat > "$BACKEND/.env" <<'EOF'
JWT_SECRET=gympro-dev-secret-change-in-production
FRONTEND_URL=http://localhost:5173
DATABASE_PATH=./src/database/gympro.db
PORT=5000
EOF
  success "Created backend/.env with defaults."
fi

case "$MODE" in
  install)
    install_deps
    ;;

  seed)
    install_deps
    seed_db
    ;;

  test)
    install_deps
    info "Running backend tests..."
    (cd "$BACKEND" && npm test)
    ;;

  build)
    install_deps
    info "Building frontend for production..."
    (cd "$FRONTEND" && npm run build)
    success "Frontend built → frontend/dist/"
    ;;

  dev)
    install_deps
    seed_db

    info "Starting backend on http://localhost:5000 ..."
    (cd "$BACKEND" && npm run dev) &
    BACKEND_PID=$!

    info "Starting frontend on http://localhost:5173 ..."
    (cd "$FRONTEND" && npm run dev) &
    FRONTEND_PID=$!

    echo ""
    success "GymPro Nepal is running!"
    echo -e "  ${CYAN}Frontend:${NC}  http://localhost:5173"
    echo -e "  ${CYAN}Backend:${NC}   http://localhost:5000"
    echo ""
    echo -e "  ${CYAN}Admin:${NC}     admin@gympro.com   / Admin@123"
    echo -e "  ${CYAN}Trainer:${NC}   trainer1@gympro.com / Trainer@123"
    echo -e "  ${CYAN}Member:${NC}    member1@gympro.com  / Member@123"
    echo ""
    echo "  Press Ctrl+C to stop."

    wait
    ;;

  stop)
    info "Stopping GymPro servers..."
    pkill -f "gympro-backend" 2>/dev/null || true
    pkill -f "vite"           2>/dev/null || true
    success "Stopped."
    ;;

  *)
    echo "Usage: $0 [dev|build|seed|test|install|stop]"
    echo ""
    echo "  dev      Install deps, seed DB, start backend + frontend (default)"
    echo "  build    Install deps, build frontend to dist/"
    echo "  seed     Install deps, seed the database"
    echo "  test     Install deps, run backend tests"
    echo "  install  Install dependencies only"
    echo "  stop     Kill running GymPro processes"
    exit 1
    ;;
esac
