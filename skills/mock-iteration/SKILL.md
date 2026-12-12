---
name: mock-iteration
description: Iterate on UI mocks with Connor on one living HTML page until he locks a direction. Use when asked for mocks, design options, variants, or a design pass.
metadata:
  requires: "the html-communication skill, for writing and publishing the page"
---

# Mock Iteration

A design session runs on one **living page**: a single HTML file that holds every open option and every decision, republished in place after each round. The $html-communication skill covers writing and publishing it; this skill covers what goes on the page and how a session moves.

## Loop

1. **Build.** Add the round's options to the living page. On the first round, copy [`scaffold.html`](scaffold.html) next to the work and build from it: it carries the Decisions table, the collapsible sections, Cmd-click toggle-all, the lightbox, and the Decided/Open tags.
2. **Publish.** Publish through $html-communication to the same `--at` path every round (pick it once, on the first round, and keep it). The URL stays stable and vaut keeps each earlier version.
3. **Report and stop.** Reply with the URL, what changed on the page (options added, options removed), and at most one question. Then wait for Connor.

The round is done when the page is republished and the reply names every option added or removed. Real components stay untouched until Connor locks a direction; implementation, PR splitting, and rollout strategy wait until the design is settled, and you raise them then.

## Picks and locks

- A **pick** ("I like option 1") is feedback. Record it, explore around it if asked, and keep the other options on the page.
- A **lock** happens only on Connor's explicit confirmation ("lock in", "lock it", or a yes to a question that proposed the lock). On a lock, delete every other option in that question from the page, mark the question Decided, and leave only the locked option. Vaut's version history holds the rest.
- Options leave the page only when Connor says to, and the reply names each one removed.

## Variance

Each option is a different **structure**: vary layout, position, container, hierarchy, and interaction (a full-screen modal against a bottom drawer against an inline panel). Colour, copy, and spacing are styling: a set that differs only in styling counts as one option.

Everything not locked is open, so explore it. When Connor asks for variants of a pick, vary its structure (where the chevron sits, which side is elevated, what collapses), and keep its locked parts fixed.

## Labels

Every option label is unique across the whole page for the whole session, and an option keeps its label for life. A removed option's label stays retired: if A to K have been used, the next set continues past them, for example L to N or a new series such as R1 to R4.

## Page

- **Decisions table** at the top, grouped by category. One row per question: id (`Q1`, `Q2`, ...), a short summary (for a Decided row, the locked option), and status Decided or Open.
- **One `<details>` section per category** (for example Status, Modal, Phone). The section under discussion this round carries `open`; every other section is collapsed.
- **Section tags** mirror the table: a section is Decided exactly when every question in it is Decided. Update the table and the tags in the same edit.
- **Options** are real styled mocks, side by side within their section, each headed by its label.
- **Screenshots and images** are `<img>` elements, so the scaffold's lightbox opens them full screen.
- **Realistic states.** Mock the real current setup (only the devices that exist today, real names, real counts), plus a fully loaded case where it shows how the design scales. Use real data over placeholder text.
- **Style.** Information-dense. Plain sections and hairline dividers, no decorative cards or pills. Section headers sit directly on their content, with no subtitle line above them. Minimal copy. Hyphens, never em dashes. Static visuals only: no pulse, shimmer, or spinner animations.

## Questions

Ask one question per reply, in grill format, numbered to continue the page's Q ids:

```
❓ **Q7** - **<question title>**: <question body, including the choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts the recommendation, and add it to the Decisions table as Open.

When Connor asks a question, answer it and offer the change. Make the change once Connor says to.
