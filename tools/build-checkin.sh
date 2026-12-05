#!/bin/bash
#
# Non-interactive build & OBS check-in for cranix-mobile-app.
# Based on tools/build-check-in.sh, but:
#   * no prompts / no vi / no xterm
#   * refuses to build unless the repo is clean and pushed
#   * writes HEAD's uuid and its changes into cranix-web.changes
#
set -euo pipefail

REPO="$HOME/OSC/home:pvarkoly:CRANIX/cranix-web"
CHANGES="$REPO/cranix-web.changes"
TARBALL="$REPO/cranix-web.tar.bz2"
AUTHOR="Peter Varkoly <pvarkoly@cephalix.eu>"
STAMP=$( date -u +"Built at: %Y-%m-%d %H:%M" )

# --- must run from the app root ---------------------------------------------
if [ ! -f package.json ] || [ ! -f src/index-prod.html ]; then
    echo "ERROR: run this from the cranix-mobile-app root." >&2
    exit 1
fi

# --- check: everything committed and pushed --------------------------------
if [ -n "$(git status --porcelain)" ]; then
    echo "ERROR: uncommitted changes; commit or discard them first." >&2
    git status --short >&2
    exit 1
fi
git fetch --quiet origin
UPSTREAM=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}')
LOCAL=$(git rev-parse '@')
REMOTE=$(git rev-parse '@{u}')
if [ "$LOCAL" != "$REMOTE" ]; then
    echo "ERROR: HEAD is not in sync with $UPSTREAM ($LOCAL vs $REMOTE)." >&2
    exit 1
fi
echo "OK: clean tree, HEAD $(git rev-parse --short HEAD) pushed to $UPSTREAM."
HEAD_UUID="$LOCAL"

# --- build -------------------------------------------------------------------
cp src/index-prod.html src/index.html
sed -i "s/VERSION-PLACE-HOLDER/${STAMP}/" src/app/services/auth.service.ts
ionic build --prod
git checkout -- src/index.html src/app/services/auth.service.ts   # undo generated edits

# --- package -----------------------------------------------------------------
( cd www && tar cjf "$TARBALL" ./* )
echo "Wrote $TARBALL"

# --- changelog entry ---------------------------------------------------------
LAST_UUID=$(grep -m1 -oE '^- [0-9a-f]{40}' "$CHANGES" | awk '{print $2}' || true)
if [ -n "$LAST_UUID" ] && git cat-file -e "${LAST_UUID}^{commit}" 2>/dev/null; then
    RANGE="${LAST_UUID}..HEAD"
else
    RANGE="HEAD"
fi

ENTRY=$(mktemp)
{
    echo "-------------------------------------------------------------------"
    echo "$(LC_ALL=C date -u) - $AUTHOR"
    echo
    echo "- $HEAD_UUID"
    git log --reverse --format='%H' "$RANGE" | while read -r sha; do
        echo "  o $(git log -1 --format='%s' "$sha")"
        body=$(git log -1 --format='%b' "$sha")
        if [ -n "$body" ]; then
            echo
            printf '%s\n' "$body" | awk '{ if (length($0)>0) print "    "$0; else print "" }'
        fi
    done
} > "$ENTRY"

cat "$ENTRY" "$CHANGES" > "$CHANGES.new"
mv "$CHANGES.new" "$CHANGES"
rm -f "$ENTRY"
echo "Updated $CHANGES"

# --- check-in ----------------------------------------------------------------
( cd "$REPO" && osc ci -n )
echo "Checked in."
