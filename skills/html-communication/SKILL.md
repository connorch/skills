---
name: html-communication
description: Writes HTML writeups and publishes them privately to files.vaut.dev. Use when the user asks for an HTML writeup of work, such as a plan, spec, findings, or report, that is not part of the codebase.
metadata:
  requires: "the vaut CLI on PATH (see the $vaut-file-hosting skill)"
---

# HTML Communication

## When to Use

Use this skill when the user wants a plan, spec, write-up, findings, summary,
report, or comparison presented as readable HTML.

Do not use it for HTML that ships as part of a product.

## Document

Create one self-contained HTML file. Aim for 1 MB or less, but keep explicitly requested
content and follow-up changes even if they push the file over 1 MB.

- Write it like a spec, not a landing page: yes dense, yes scannable, no hero,
  no decorative chrome, no marketing voice, and no em dashes.
- Talk in ASD-STE100 Simplified Technical English, and use the ubiquitous language from `CONTEXT.md` if one exists.
- Make it mobile-readable with a responsive viewport and no fixed-width layout.
- Use semantic HTML, inline CSS, inline SVG, and HTTPS or data-URL images.
- Use diagrams, charts, or visualizations when you think it will actually be useful to the user. Connor is a visual learner.
- Use an inline classic script only when interactivity materially helps. Keep
  scripted pages useful without JavaScript. Vaut runs the page in a sandbox
  with an opaque origin: scripts cannot fetch Vaut URLs (inline the data
  instead), and browser storage (localStorage, IndexedDB), cookies, and
  workers do not work.
- In script-free files, give external links `target="_blank"` and
  `rel="noopener noreferrer"`. If any script exists, omit `target="_blank"`.

Never include external or module scripts, inline event handlers, `javascript:`
URLs, forms, frames, embeds, objects, applets, meta refresh, linked stylesheets,
secrets, private URLs, or local filesystem paths.

### Palette

This palette is a suggestion. Use unless you have a need or are asked to deviate.

```
--bg:        #121212   page background
--surface:   #1A1A1A   cards, code blocks, table header rows. Go slightly lighter for each level of elevation. (ex: #222222 for lvl 2)
--text:      #E0E0E0   body copy and headings
--muted:     #A0A0A0   labels, captions, metadata
--border:    #2A2A2A   dividers and hairlines
--accent:    #90CAF9   links and emphasis
--success:   #A5D6A7   positive status indicator (passed, added, etc.)
--warning:   #FFCC80   caution status indicator (flaky, degraded, needs review, etc.)
--danger:    #CF6679   negative status indicator (blocked, failed, removed, etc.)
```

## UI Mocks

For mocks, design options, or variants, use the $mock-iteration skill instead. It covers the page and publishing on its own.

## Publish

Connor has given standing permission to upload every artifact created or updated
with this skill. Upload is required, including in Auto mode. Do not ask for
separate permission or stop at the local file.

1. Write the HTML file locally, named per the $vaut-file-hosting skill's naming
   convention (kebab-case, descriptive, `.html`).
2. Run `vaut put --at docs/<file name> <file path>` (uploads are private by
   default; add `--force` when updating a document that is already
   published).
3. Report the local path and the returned files.vaut.dev URL.

Re-upload to the same `--at` path with `--force` to update the document in
place; the URL stays stable across iterations. Use a new path only for a
genuinely new document. Only Connor can open private URLs (signed in to
vaut.dev in the browser, or through the CLI); never embed them in public PRs
or issues. To read one back, run `vaut read <url>`.

If `vaut` is missing or not signed in, tell the user instead of guessing. Never claim the document is hosted before the upload succeeds. Do
not verify in a browser unless the user asks.
