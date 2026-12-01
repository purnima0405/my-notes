<img src="assets/icon.svg" width="64" height="64" alt="">

# my-notes

My personal learning notebook, written daily, by topic, or however it fits. Built with [Astro Starlight](https://starlight.astro.build).

## Notebooks

| Notebook | Folder |
| --- | --- |
| Engineering Notes | `src/content/docs/engineering/` |
| Electric Sheep Notes | `src/content/docs/electric-sheep/` |
| Design Notes | `src/content/docs/design/` |
| Article Notes | `src/content/docs/articles/` |

Notes are numbered **Day 01, Day 02…** within each notebook (optional). A note can be Markdown, or a fully designed standalone `.html` page that keeps its own look.

## Add a note

```bash
npm install                                                      # once
npm run new -- "KV Cache" --notebook engineering --tags llms     # Markdown note with an outline
npm run new -- ~/Documents/Design\ Notes/Colour.html --notebook design   # import an HTML note
npm run dev                                                      # preview at http://localhost:4321
git add -A && git commit -m "Design: day 2" && git push         # publish (site updates in ~1 min)
```

See the **How to add notes** page on the site for resources, revision questions and HTML `<meta>` options.

## Features

- Home page with all four notebooks; each notebook page lists its notes by day.
- Resources per note, collected on an *All resources* page.
- *Revise*: "Mark as revised" with spaced repetition (1 → 3 → 7 → 14 → 30 → 60 → 120 days), stored per browser.
- Search (⌘K), dark/light mode, "Listen" read-aloud, mobile friendly, installable on your phone.

## Layout

```
src/content/docs/
  index.mdx                 # home page
  revise.mdx, resources.mdx # notebook pages
  <notebook>/index.mdx      # notebook page (title, description, sectionOrder)
  <notebook>/<note>.md|html # notes
src/components/             # note header/footer, home lists, revise board
scripts/new-note.mjs        # note generator / HTML importer
src/lib/html-notes-loader.ts # turns .html files into notes
```

Images: put them next to a note and reference them with `![alt](./diagram.png)`.
