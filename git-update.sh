#!/usr/bin/env bash
# Checks, commits, tags and pushes the current version of THIS project to GitHub.
#   ./git-update.sh             check, commit, tag vX.Y.Z, push
#   ./git-update.sh --no-push   same, but do not push
# Before running: bump the version (npm version patch|minor --no-git-tag-version)
# and add the matching top entry in CHANGELOG.md. Run ./release.sh for the backup zip.
# It never changes your git config and never force-pushes.
set -eu

REPO_URL="https://github.com/LordArris2025/QubroGhostHunter.git"
BRANCH="main"
# Used only if git has no identity configured (passed per command, not saved).
FALLBACK_NAME="LordArris2025"
FALLBACK_EMAIL="193379690+LordArris2025@users.noreply.github.com"

PUSH=1
[ "${1:-}" = "--no-push" ] && PUSH=0

cd "$(dirname "$0")"
fail() { echo "STOP: $*" >&2; exit 1; }

# 1. Version must match the top CHANGELOG entry, and must be new.
VERSION="$(node -p "require('./package.json').version")"
TOP="$(sed -n 's/^## v\([0-9][0-9.]*\).*/\1/p' CHANGELOG.md | head -n 1)"
[ "$VERSION" = "$TOP" ] || fail "package.json is $VERSION but CHANGELOG top entry is v$TOP."
TAG="v$VERSION"
git rev-parse -q --verify "refs/tags/$TAG" >/dev/null && fail "tag $TAG already exists. Bump the version first."

# 2. Quality checks.
echo "Running typecheck, lint and tests..."
npm run -s typecheck
npm run -s lint
npm test --silent

# 3. Kiroween rule: .kiro must never appear in .gitignore.
if grep -q '\.kiro' .gitignore; then fail ".gitignore mentions .kiro. Remove it (Kiroween rules)."; fi
[ -d .kiro/steering ] && [ -d .kiro/specs ] || fail ".kiro/steering or .kiro/specs is missing."

# 4. Branch and remote.
if [ -z "$(git branch --show-current)" ] || [ "$(git branch --show-current)" != "$BRANCH" ]; then
  git rev-parse -q --verify HEAD >/dev/null 2>&1 && fail "current branch is not $BRANCH."
  git branch -M "$BRANCH"
fi
if git remote get-url origin >/dev/null 2>&1; then
  [ "$(git remote get-url origin)" = "$REPO_URL" ] || fail "origin is $(git remote get-url origin), expected $REPO_URL."
else
  git remote add origin "$REPO_URL"
fi

# 5. Stage, then scan for secrets before committing.
git add -A
if git diff --cached --name-only | grep -iE '(^|/)(key\.json|\.env(\..*)?|.*\.pem)$|node_modules/|\.zip$'; then
  git reset -q
  fail "secret-looking or build files are staged (listed above). Add them to .gitignore."
fi
git diff --cached --quiet && fail "nothing to commit."
echo "Files to commit:"; git status --short

# 6. Commit and tag.
SUMMARY="$(grep -m1 "^## v$VERSION " CHANGELOG.md | sed -E 's/^## v[0-9.]+ \([0-9-]+, (.*)\)$/\1/')"
GIT_ID=()
if [ -z "$(git config user.name || true)" ] || [ -z "$(git config user.email || true)" ]; then
  GIT_ID=(-c "user.name=$FALLBACK_NAME" -c "user.email=$FALLBACK_EMAIL")
fi
git "${GIT_ID[@]}" commit -q -m "$TAG: ${SUMMARY:-update}"
git "${GIT_ID[@]}" tag -a "$TAG" -m "$TAG"
echo "Committed and tagged $TAG."

# 7. Push (never forced).
if [ "$PUSH" -eq 1 ]; then
  echo "Pushing to $REPO_URL ..."
  if git push origin "$BRANCH" --follow-tags; then
    echo "Pushed $TAG."
  else
    echo "Push failed (login needed?). The commit and tag are saved locally." >&2
    echo "Run in your own terminal:  git push origin $BRANCH --follow-tags" >&2
    exit 1
  fi
else
  echo "Skipped push (--no-push)."
fi
