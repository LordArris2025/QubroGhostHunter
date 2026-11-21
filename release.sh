#!/usr/bin/env bash
# Makes a backup zip of the current version, outside the repo, in
# ~/Downloads/QubroGhostHunter_releases/ (override with RELEASE_DIR=/some/folder).
# Usage: ./release.sh
# Bump the version first:  npm version patch --no-git-tag-version   (fixes, docs)
#                          npm version minor --no-git-tag-version   (task or feature)
# then add a CHANGELOG.md entry with the same version at the top.
# Refuses to overwrite an existing zip, so every zip is a new version.
set -eu

cd "$(dirname "$0")"
ROOT="$(pwd -P)"
NAME="$(basename "$ROOT")"
OUT_DIR="${RELEASE_DIR:-$HOME/Downloads/${NAME}_releases}"

VERSION="$(node -p "require('./package.json').version")"
TOP="$(sed -n 's/^## v\([0-9][0-9.]*\).*/\1/p' CHANGELOG.md | head -n 1)"

if [ "$VERSION" != "$TOP" ]; then
  echo "Version mismatch: package.json is $VERSION but CHANGELOG.md top entry is v$TOP." >&2
  echo "Add a CHANGELOG entry for v$VERSION (or bump the version), then run again." >&2
  exit 1
fi

ZIP="$OUT_DIR/${NAME}-v${VERSION}.zip"
if [ -e "$ZIP" ]; then
  echo "$ZIP already exists. Bump the version first (npm version patch --no-git-tag-version)." >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
# Run from the parent so the zip has one top-level folder.
(cd .. && zip -rq "$ZIP" "$NAME" \
  -x "$NAME/node_modules/*" "$NAME/dist/*" "$NAME/coverage/*" "$NAME/.git/*" \
     "$NAME/*.log" "$NAME/.dev-server.pid" "*.DS_Store")

echo "Created: $ZIP ($(du -h "$ZIP" | cut -f1))"
echo "Contains .kiro: $(unzip -l "$ZIP" | grep -c "/.kiro/") files"
