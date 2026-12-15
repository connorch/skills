---
name: mock-iteration
description: Iterate on UI mocks on one living page until Connor locks a direction. Use when asked for mocks, design options, variants, or a design pass.
metadata:
  requires: "the vaut CLI on PATH (see the $vaut-file-hosting skill)"
---

# Mock Iteration

A design session runs on one **living page**: a single HTML file that holds every open option and every decision, privately published with the $vaut-file-hosting skill and republished in place each **round**.

The page mocks one or more **surfaces**: each a thing being designed (an activity page, a device modal, a status indicator) that ends in one chosen option. Each surface holds **options**: whole, alternative takes on that surface. When a surface hides two independent choices, split it into two surfaces.

## Loop

1. **Build.** Update the living page for this round. On the first round, start from a copy of [`scaffold.html`](scaffold.html), which already carries the page behaviour under [Page](#page), and swap in the app's [Theme](#theme).
2. **Publish** to the same vaut path every round and name the result `round-<n>` (see [Publish](#publish)), so the URL stays stable and every round stays reachable by name.
3. **Report and stop.** Reply with the URL, the round's Name, and every option added or removed (by label). Then wait for Connor.

The round is done when the page is republished, the round is named, and the reply names every option added or removed. Real components stay untouched until Connor locks a direction. Implementation, PR splitting, and rollout strategy wait until the design is settled; raise them then.

## Picks and locks

You **prune**: the page shows only options Connor is still likely to choose. Each round's Named Version keeps everything removed.

- A **pick** ("I like 2C") narrows the surface: delete its other options and add new variants of the pick (2D, 2E). The surface stays Open.
- Prune any other option Connor's feedback rules out, named or not.
- A **lock** takes Connor's explicit confirmation, such as "lock in 2C". On a lock, the surface keeps only the locked option and turns Decided, and it gets no new variants.

## Variance

Each option is a different **structure**: layout, position, container, hierarchy, or interaction (a full-screen modal against a bottom drawer against an inline panel). Colour, copy, and spacing are **styling**, and options that differ only in styling count as one.

Everything not locked is open, so explore it. Variants of a pick keep what Connor liked about it and vary the rest of its structure (where the chevron sits, which side is elevated, what collapses).

## Labels

Surfaces are numbered and options take their surface's number plus a letter, so Connor can answer "1B, 2C, 3F":

- Surface header: `Surface 2: Device modal`
- Option header: `Option 2C - bottom drawer`
- Frame caption: `2C.1 Step 1: tap a Room`, or `2C.3 Loading`

Surface and option labels are **permanent**: each names one surface or option for the whole session, and a removed one's label is retired, never reused. New surfaces take the next unused number; new options take the next unused letter in their surface (after 2A to 2C, the next are 2D and 2E; after Z, AA). Editing an option keeps its label: a fixed frame or an added step is still 2C, and a new letter is for a real variant.

An option shown in more than one picture holds **frames**: the steps of a flow, the states of its design (a button's default, loading, and disabled looks), or both. Frames are numbered after their option's label in display order (`2C.1`, `2C.2`), so Connor can point at one in feedback; picks and locks name options, never frames. Steps in order have `→` between them; states have none, and their caption names the state. Frame numbers follow the current page: when frames are added or removed, the reply says which moved (the old 2C.2 is now 2C.3).

## Theme

Mocks are written in **Tailwind** utilities, styled with the app's own theme, so they sit cohesively in the app and their classes carry straight into implementation. Use the app's shadcn class strings for any component it already has.

The scaffold loads Tailwind from its pinned CDN script and compiles the `<style type="text/tailwindcss">` block in the browser. Replace that block's contents with the app's theme: find the CSS file holding `@import "tailwindcss"` or `@theme` (shadcn puts it in `globals.css` or `styles.css`) and copy its `@custom-variant`, `:root`, `.dark`, `@theme`, and `@layer base` blocks. Leave out `@import` and `@plugin` lines; the CDN cannot load packages. With no app theme in reach, keep the scaffold's shadcn neutral fallback.

**Fonts.** A theme font set at runtime (`--font-sans: var(--font-geist-sans)` from `next/font`) is undefined in the mock, which then falls back to the system font. Load the same font from Google Fonts with a `<link>` in `<head>` and define the variable in the theme block (`:root { --font-geist-sans: "Geist", ui-sans-serif, system-ui, sans-serif; }`). A font Google Fonts lacks keeps the system stack.

**Icons.** The scaffold loads Iconify, which renders any icon set as `<iconify-icon icon="<prefix>:<name>">`. Use the app's icon library: find it in `package.json` and use its prefix (`lucide-react` → `lucide`, `@tabler/icons-react` → `tabler`, `@heroicons/react` → `heroicons`, `@phosphor-icons/react` → `ph`, `@radix-ui/react-icons` → `radix-icons`; for `react-icons`, the import path's set, such as `react-icons/lu` → `lucide`). Names are the component name in kebab-case, without the library's prefix or `Icon` affix: `<ChevronDown />` is `lucide:chevron-down`, `<IconSettings />` is `tabler:settings`, `<LuBell />` is `lucide:bell`. A non-default style is a suffix, such as `heroicons:bell-solid`.

The `dark` class on `<html>` picks the mode; set it to the app's default.

## Page

- **Decisions table** at the top. One row per surface: its label, its state (the locked option once Decided, otherwise the options still on the page), and status Decided or Open.
- **One `<details>` per surface.** On page load, only the surface under discussion this round is expanded: it alone carries `open`, and every other surface loads collapsed.
- **Surface tags** mirror the table: a surface reads Decided exactly when it is locked. Change the table and the tags in the same edit.
- **Options** are real styled mocks, side by side within their surface. Each picture of an option is a `<figure data-frame>`; its frames wrap like the rest of the page.
- **Full screen.** Clicking a frame or image opens it full screen, scaled with a CSS transform so its layout is unchanged.
- **Realistic states.** Mock the real current setup (only the devices that exist today, real names, real counts), plus a fully loaded case where it shows how the design scales. Copy uses the app's real wording and the terms in its `CONTEXT.md`, if one exists.
- **Style.** Information-dense, minimal copy. Plain sections on hairline dividers, with headers sitting directly on their content: no decorative cards or pills, no subtitle lines. Hyphens for every dash. Static visuals only: no pulse, shimmer, or spinners.

The page is one self-contained HTML file of any size, readable on a phone. Its external resources are the scaffold's Tailwind and Iconify scripts and any Google Fonts stylesheet; behaviour goes in an inline `<script>` using `addEventListener`. It holds no secrets, private URLs, or local filesystem paths.

## Publish

Connor has given standing permission to upload the living page every round, in every mode; upload without asking.

- Name the file in kebab-case, ending in `.html`.
- First round: `vaut put --at docs/<file name> <file path>`. Every later round: the same command with `--force`. Uploads are private by default; only Connor can open the URL.
- After each upload, name it: `vaut name docs/<file name> round-<n>`, counting from `round-1`. This snapshots the page as a Named Version, reachable at `?version=round-<n>`, so Connor can ask for "the round 3 options" back. Continue from the highest `round-<n>` in `vaut history docs/<file name>`; a Name is never reused.
- Report the URL only after the upload succeeds. If `vaut` is missing or not signed in, tell Connor.
- Keep the private URL out of public PRs and issues.
