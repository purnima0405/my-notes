#!/usr/bin/env bash
# Create (or open) a note.
#   ./scripts/note.sh                 -> today's daily note: daily/YYYY/MM/YYYY-MM-DD.md
#   ./scripts/note.sh topic <name>    -> topic note: topics/<name>.md
#   ./scripts/note.sh push ["msg"]    -> commit everything and push
set -euo pipefail
cd "$(dirname "$0")/.."
today=$(date +%Y-%m-%d)

open_note() { echo "$1"; "${EDITOR:-open}" "$1" 2>/dev/null || true; }

case "${1:-daily}" in
  daily)
    f="daily/$(date +%Y)/$(date +%m)/$today.md"
    if [ ! -f "$f" ]; then
      mkdir -p "$(dirname "$f")"
      sed "s/{{DATE}}/$today/" templates/daily.md > "$f"
    fi
    open_note "$f" ;;
  topic)
    name="${2:?usage: note.sh topic <name>}"
    slug=$(echo "$name" | tr '[:upper:] ' '[:lower:]-')
    f="topics/$slug.md"
    if [ ! -f "$f" ]; then
      sed -e "s/{{TITLE}}/$name/" -e "s/{{DATE}}/$today/" templates/topic.md > "$f"
    fi
    open_note "$f" ;;
  push)
    git add -A
    git commit -m "${2:-Notes: $today}" || echo "Nothing to commit."
    git push ;;
  *) echo "usage: note.sh [daily | topic <name> | push [msg]]"; exit 1 ;;
esac
