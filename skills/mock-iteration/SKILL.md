---
name: mock-iteration
description: Iterate on UI mocks on one living page until Connor locks a direction. Use when asked for mocks, design options, variants, or a design pass.
metadata:
  requires: "the vaut CLI on PATH (see the $vaut-file-hosting skill)"
---

# Mock Iteration

A design session runs on one **living page**: a single HTML file, built from a small React app that uses the app's own components, that holds every open option and every decision. It is privately published with the $vaut-file-hosting skill and republished in place each **round**.

The page mocks one or more **surfaces**: each a thing being designed (an activity page, a device modal, a status indicator) that ends in one chosen option. Each surface holds **options**: whole, alternative takes on that surface. When a surface hides two independent choices, split it into two surfaces.

## Loop

1. **Build.** Write this round into the session's `mocks.tsx` and build the page (see [Mock app](#mock-app)). On the first round, set the session up first.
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

An option shown in more than one picture holds **frames**: the steps of a flow, the states of its design (a button's default, loading, and disabled looks), or both. The kit numbers frames after their option's label in display order (`2C.1`, `2C.2`), so Connor can point at one in feedback; picks and locks name options, never frames. Mark the steps of a flow `step`, and the kit puts `→` between them; give a state a caption naming it. Frame numbers follow the current page: when frames are added or removed, the reply says which moved (the old 2C.2 is now 2C.3).

## Mock app

Each session is a small Vite app (Vite 8 or later) inside the app package (the one holding its React components and Tailwind stylesheet), at `<app>/.context/mocks/<session>/`. It builds into one self-contained HTML file with the app's real components, theme, fonts, and icons inlined, so the page looks like the app and a locked option's code carries straight into implementation.

Set a session up once:

1. Copy [`template/`](template/) to `<app>/.context/mocks/<session>/`. If `git check-ignore` does not report the folder ignored, add `.context/` to the file `git rev-parse --git-path info/exclude` names, never to a tracked `.gitignore`.
2. Point it at the app: in `styles.css`, the paths to the app's stylesheet (the one holding `@import "tailwindcss"`) and its source folder; in `vite.config.ts`, the app's `resolve.alias`; in `tsconfig.json`, the app's tsconfig.

Each round, from the app package, with its package manager:

1. Typecheck: `pnpm exec tsc -p .context/mocks/<session>`.
2. Build with the Vite CLI the app's `build` script uses: `pnpm exec vite build --config .context/mocks/<session>/vite.config.ts`, or `pnpm exec vp build --config ...` in a Vite+ repo. The page is the session's `dist/index.html`.
3. Serve the page under vaut's sandbox with `node .context/mocks/<session>/serve.mjs`, open the URL it prints, and confirm the focus surface renders with no console errors.

**Import to reuse, copy to change.** Import the app's components as they are, with mock data through their props. To change a component, copy it into the session folder and change the copy; the app's own files stay untouched until Connor locks a direction. Wrap the page in whatever providers the components need (a fresh `QueryClient`, say) inside `mocks.tsx`. `mocks.tsx` freezes the clock (`freezeClock`) at a moment you choose, so components that read the time import as they are. Copy as a **still** a component that fetches, streams, draws WebGL, uses browser storage (which throws in vaut's sandbox), or portals out of its frame (a dialog, drawer, or popover): the copy renders one moment of it in place. A file the app loads by URL from its `public/` folder (`/logo.svg`) is missing from the published page: import it instead (or point a relative `url()` in `styles.css` at it), so the build inlines it.

`mocks.tsx` describes the session as data (`Session`, in `kit.tsx`): its `focus` surface, and each surface's options, frames, and `locked` option. The kit renders the rest: the Decisions table, Decided/Open tags derived from `locked`, frame labels and step arrows, and full screen on a click (the frame rendered again at its own size and scaled, so its layout never changes). Only the `focus` surface starts expanded. Cmd-click (Ctrl-click) a surface header to expand or collapse all surfaces. Options stack vertically and start expanded. Click an option header to toggle just that option.

Frames are inert pictures; show each state as its own frame, and wrap the element a step taps in `<Tap>` to mark it (its `className` sizes the wrapper, such as `flex-1`).

A whole screen goes in a frame with the device's `size`, such as `[1280, 800]` or `[390, 844]`. Its fixed and absolute children stay inside the frame, and its viewport-height classes (`h-screen`, `h-dvh`, and their `min-h-` forms) fill it. Other viewport units and breakpoints (`100vh`, `md:`) follow the browser window, so a screen that needs them is copied and sized to its frame (`h-full`).

## Content

- **Realistic states.** Mock the real current setup (only the devices that exist today, real names, real counts), plus a fully loaded case where it shows how the design scales. Start from the app's fixtures or data snapshots where it has them. Copy uses the app's real wording and the terms in its glossary (`CONTEXT.md` or `GLOSSARY.md`), if one exists.
- **Style.** Information-dense, minimal copy. Plain sections on hairline dividers, with headers sitting directly on their content: no decorative cards or pills, no subtitle lines. Hyphens for every dash. Static visuals only: no pulse, shimmer, or spinners.
- **Self-contained.** The page holds no secrets, private URLs, or local filesystem paths.

## Publish

Connor has given standing permission to upload the living page every round, in every mode; upload without asking.

- The vaut path is `docs/<session>.html`, with the session named in kebab-case.
- First round: `vaut put --at docs/<session>.html <session folder>/dist/index.html`. Every later round: the same command with `--force`. Uploads are private by default; only Connor can open the URL.
- After each upload, name it: `vaut name docs/<session>.html round-<n>`, counting from `round-1`. This snapshots the page as a Named Version, at the URL `vaut name` prints, so Connor can ask for "the round 3 options" back. Continue from the highest `round-<n>` in `vaut history docs/<session>.html`; a Name is never reused.
- Report the URL only after the upload succeeds. If `vaut` is missing or not signed in, tell Connor.
- Keep the private URL out of public PRs and issues.
