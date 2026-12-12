---
name: mock-iteration
description: Iterate on UI mocks on one living page until Connor locks a direction. Use when asked for mocks, design options, variants, or a design pass.
metadata:
  requires: "the html-communication skill, for writing and publishing the page"
---

# Mock Iteration

A design session runs on one **living page**: a single HTML file that holds every open option and every decision, republished in place each **round**. $html-communication writes and publishes it; this skill decides what goes on it and how the session moves.

## Loop

1. **Build.** Update the living page for this round. On the first round, start from a copy of [`scaffold.html`](scaffold.html), which already carries the page behaviour under [Page](#page).
2. **Publish** through $html-communication to the same `--at` path every round, so the URL stays stable and vaut keeps every earlier version.
3. **Report and stop.** Reply with the URL, every option added or removed, and at most one question (see [Questions](#questions)). Then wait for Connor.

The round is done when the page is republished and the reply names every option added or removed. Real components stay untouched until Connor locks a direction. Implementation, PR splitting, and rollout strategy wait until the design is settled; raise them then.

## Picks and locks

- A **pick** ("I like option 1") is feedback. Its question stays Open and the other options stay on the page.
- A **lock** takes Connor's explicit confirmation: "lock in", or a yes to a question that proposed the lock. On a lock, delete every other option for that question and mark it Decided. Vaut's version history keeps the rest.
- Options leave the page only when Connor says so.

## Variance

Each option is a different **structure**: layout, position, container, hierarchy, or interaction (a full-screen modal against a bottom drawer against an inline panel). Colour, copy, and spacing are **styling**, and options that differ only in styling count as one.

Everything not locked is open, so explore it. Variants of a pick vary its structure (where the chevron sits, which side is elevated, what collapses) and keep its locked parts fixed.

## Labels

Labels are **permanent**: each names one option for the whole session, and a removed option's label is retired, never reused. If A to K are taken, continue past them, for example L to N or a new series such as R1 to R4.

## Page

- **Decisions table** at the top, grouped by category. One row per question: id (`Q1`, `Q2`, ...), a short summary (the locked option, once Decided), and status Decided or Open.
- **One `<details>` section per category** (for example Status, Modal, Phone). Only the section under discussion this round carries `open`.
- **Section tags** mirror the table: a section reads Decided exactly when every question in it is Decided. Change the table and the tags in the same edit.
- **Options** are real styled mocks, side by side within their section, each headed by its label.
- **Images and screenshots** are `<img>` elements, so the lightbox opens them full screen.
- **Realistic states.** Mock the real current setup (only the devices that exist today, real names, real counts), plus a fully loaded case where it shows how the design scales.
- **Style.** Information-dense, minimal copy. Plain sections on hairline dividers, with headers sitting directly on their content: no decorative cards or pills, no subtitle lines. Hyphens for every dash. Static visuals only: no pulse, shimmer, or spinners.

## Questions

Ask in grill format, continuing the page's Q ids, and add each question to the Decisions table as Open:

```
❓ **Q7** - **<question title>**: <question body, including the choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts the recommendation.

When Connor asks a question, answer it and offer the change; make it once Connor says to.
