<img src="assets/icon.svg" width="64" height="64" alt="">

# my-notes

My personal learning notes — written daily, by topic, or however it fits.

## Layout

```
daily/YYYY/MM/YYYY-MM-DD.md   # what I learned on a given day
topics/<topic>.md             # longer-lived notes on one subject (or topics/<topic>/ folders)
templates/                    # starting templates for new notes
scripts/note.sh               # helper to create notes and push
```

## Usage

```bash
./scripts/note.sh                    # create/open today's daily note
./scripts/note.sh topic "Docker"     # create/open topics/docker.md
./scripts/note.sh push               # commit all changes and push
./scripts/note.sh push "Notes on X"  # same, with a custom message
```

Or just create any `.md` file anywhere and `git add . && git commit -m "..." && git push`.
