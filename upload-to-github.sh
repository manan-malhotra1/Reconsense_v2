#!/usr/bin/env bash
# Push this project to https://github.com/manan-malhotra1/Reconsense_v2
# Usage: ./upload-to-github.sh
# Optional env:
#   GIT_REMOTE_URL  — default https://github.com/manan-malhotra1/Reconsense_v2.git
#   GIT_BRANCH      — default main
#   COMMIT_MESSAGE  — default includes timestamp if unset

set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

REPO_URL="${GIT_REMOTE_URL:-https://github.com/manan-malhotra1/Reconsense_v2.git}"
BRANCH="${GIT_BRANCH:-main}"

ensure_gitignore() {
  if [[ -f .gitignore ]]; then
    return 0
  fi
  cat <<'EOF' > .gitignore
# Dependencies
node_modules/
frontend/node_modules/
backend/node_modules/

# Builds & caches
dist/
frontend/dist/
*.tsbuildinfo

# Env & secrets
.env
.env.*
!.env.example

# OS / editor
.DS_Store
*.log
EOF
  echo "Created .gitignore (this repo had none; edit if needed)."
}

ensure_gitignore

if [[ ! -d .git ]]; then
  git init
  git branch -M "$BRANCH"
  echo "Initialized git repository."
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git add -A

if git diff --cached --quiet; then
  echo "Nothing to commit (working tree clean after staging). Push anyway? Checking remote..."
else
  MSG="${COMMIT_MESSAGE:-Upload ReconSense $(date -u +%Y-%m-%dT%H:%MZ)}"
  git commit -m "$MSG"
fi

echo "Pushing to origin ($BRANCH)..."
git push -u origin "$BRANCH"

echo "Done. Remote: $REPO_URL"
