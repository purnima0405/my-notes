<img src="assets/icon.svg" width="64" height="64" alt="">

# my-notes

My personal learning notebook, written daily, by topic, or however it fits. Built with [Astro Starlight](https://starlight.astro.build).

## Features

- **Topics + Day NN**: each folder is a topic; notes can carry an optional `day` number.
- **Resources**: attach videos, papers, docs and links in frontmatter; they show as cards on the note and on the *All resources* page.
- **Revise**: per-note "Mark as revised" with spaced-repetition intervals (1 → 3 → 7 → 14 → 30 → 60 → 120 days), plus a Revise page with filters and a random-note button. Progress is stored per browser.
- **Revision cards**: `<details>` blocks in a note become expandable Q&A cards.
- Search (⌘K), dark/light mode, table of contents, prev/next, "Listen" (reads the note aloud), mobile-friendly, installable on your phone's home screen.

## Write a note

```bash
npm install                                          # once
npm run new -- "Attention" --topic llms --tags llms  # creates src/content/docs/llms/attention.md (next Day number)
npm run new -- "Random idea" --topic misc --no-day   # no Day number
npm run dev                                          # preview at http://localhost:4321 (live reload)
```

Then fill in the note and publish:

```bash
git add -A && git commit -m "Day 02: Attention" && git push
```

Pushing to `main` rebuilds and deploys the site automatically (GitHub Actions → GitHub Pages).

## Layout

```
src/content/docs/
  index.mdx                 # home page
  revise.mdx, resources.mdx # notebook pages
  <topic>/index.md          # topic overview (title, description, optional sectionOrder)
  <topic>/<note>.md         # notes
src/components/             # note header/footer, home lists, revise board
scripts/new-note.mjs        # note generator
```

Images: put them next to a note and reference them with `![alt](./diagram.png)`.
