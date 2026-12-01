---
title: How to add notes
description: Adding Markdown or HTML notes to any notebook.
---

There are four notebooks: **Engineering**, **Electric Sheep**, **Design** and **Article** notes. Each is a folder in `src/content/docs/`. Anything you put in a folder shows up in the sidebar, on the home page, on the notebook's page and in search automatically.

## Option 1: a Markdown note

```bash
npm run new -- "KV Cache" --notebook engineering --tags llms,inference
```

This creates `src/content/docs/engineering/kv-cache.md` with the next **Day** number for that notebook and a ready-made outline. Fill it in, then push.

Attach resources in the frontmatter at the top of the note:

```yaml
resources:
  - title: Attention Is All You Need
    url: https://arxiv.org/abs/1706.03762
    type: paper   # video | article | paper | docs | course | repo | book | other
```

Write revision questions as expandable blocks:

```html
<details>
<summary>What does the KV cache store?</summary>

The keys and values of earlier tokens, so they aren't recomputed.
</details>
```

## Option 2: a standalone HTML note

Have a fully designed HTML page (like the Design note)? Import it:

```bash
npm run new -- ~/Documents/Design\ Notes/My\ Note.html --notebook design
```

It is copied into the notebook with the next Day number and keeps its own design. The page title comes from its `<title>`. You can also adjust these tags in its `<head>`:

```html
<meta name="description" content="One-line summary">
<meta name="note:day" content="2">
<meta name="note:date" content="2026-12-02">
<meta name="note:tags" content="typography, colour">
<meta name="note:resource" content="video | Video title | https://youtu.be/...">
```

## Publish

```bash
git add -A && git commit -m "Design: day 2" && git push
```

The site rebuilds and updates in about a minute.

## Add another notebook

Create a folder with an `index.mdx` (copy one from an existing notebook and change the title, description and `sectionOrder`).
