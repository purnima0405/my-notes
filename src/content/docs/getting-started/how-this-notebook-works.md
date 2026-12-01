---
title: How This Notebook Works
description: The anatomy of a note — day numbers, resources, revision cards and more.
day: 1
date: 2026-12-01
tags: [meta, notes]
sidebar:
  label: Day 01 · How This Notebook Works
  order: 1
resources:
  - title: Starlight — authoring content in Markdown
    url: https://starlight.astro.build/guides/authoring-content/
    type: docs
    note: callouts, code blocks, tabs
  - title: Spaced repetition (Wikipedia)
    url: https://en.wikipedia.org/wiki/Spaced_repetition
    type: article
    note: why the Revise page exists
---

This is an example note. Feel free to delete it once you've written your own.

## What a note looks like

Every note is a Markdown file. The top part (the **frontmatter**) holds the details:

```yaml
---
title: Attention
description: One line shown in lists and search.
day: 3                 # optional "Day 03" label
date: 2026-12-03
tags: [llms, transformers]
resources:             # rendered as cards at the end of the note
  - title: Attention Is All You Need
    url: https://arxiv.org/abs/1706.03762
    type: paper        # video | article | paper | docs | course | repo | book | other
    note: the original paper
---
```

Everything below that is ordinary Markdown: headings, lists, **bold**, `code`, tables, images.

## Intuition

Write the idea in your own words first, as if explaining it to a friend. That's the part you'll re-read most.

:::tip[Callouts]
Use `:::note`, `:::tip`, `:::caution` or `:::danger` blocks to highlight things.
:::

## Code

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"
```

## Revise

Write questions for future-you. Readers expand each one to check the answer.

<details>
<summary>Where do resources go?</summary>

In the `resources:` list in the frontmatter. They appear as cards at the bottom of the note and on the **All resources** page.
</details>

<details>
<summary>How does the Revise page decide what's due?</summary>

Each time you press **Mark as revised**, the next review is pushed further out: 1, 3, 7, 14, 30, 60, then 120 days.
</details>
