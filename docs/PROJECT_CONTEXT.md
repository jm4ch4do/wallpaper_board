# Project Context (read this first)

Fixed-size (3440x1440) dark dashboard "Wallpaper Board", built with Astro 7 + Tailwind CSS 4. It is a static page meant to be used as a wallpaper/board: it tracks courses, projects and progress. No framework runtime, no routing, a single page.

## Commands

- `npm run dev` — dev server.
- `npm run build` — outputs `dist/`. Required for changes to show up when opening `dist/index.html` directly.
- `npm run preview` — serve the build.

`dist/index.html` is opened via `file://` and also served by static servers (Sucrose). The build is **flat** (`build.format: 'file'` in `astro.config.mjs`): `index.html`, `wide-display.html`, `js/` and `_astro/` all sit side by side, so every path is a plain relative path. `astro.config.mjs` has an `astro:build:done` hook that rewrites root-absolute `href`/`src` to `./...` in the top-level HTML files. Do not remove it and do not add root-absolute asset URLs that bypass it (e.g. in JS-generated markup).

Links between the two pages go through `DisplaySwitch` (`to="standard" | "wide"`), which uses the dev routes (`/`, `/wide-display`) in `npm run dev` and `./index.html` / `./wide-display.html` in the build. Never link to a folder-style URL such as `./wide-display`: Astro's dev server resolves it, but static servers do not (this caused "File not found" on the desktop).

## Architecture: data -> components -> page

| Layer | Location | Role |
| --- | --- | --- |
| Data | `src/data/*.ts` | Typed arrays that drive every repeated list. Each file exports an interface + the data. |
| Components | `src/components/*.astro`, `src/components/<name>/` | One visual block each, or a small reusable item. Receive data as props. Blocks with several parts get a folder: `src/components/<name>/index.astro` is the root (pages import it), with its parts beside it. See the component folder convention under Conventions. |
| Page | `src/pages/index.astro`, `wide-display.astro` | Compose the dashboard with fixed pixel sizes, inside the shared `BoardFrame`. |
| Layout | `src/layouts/BaseLayout.astro` | `<html>` shell, imports `src/style.css`, loads `public/js/client/app.client.js` (`is:inline`, `defer`). |
| Styles | `src/style.css` | Tailwind import, body canvas size, reusable classes (`.dot`, `.sq`, `.section-title`, ...). |
| Behaviors | `src/behaviors/*.ts` | Reusable DOM interactions shared by several components (pointer drag, popover, palette target, template clone). Imported by `*.client.ts` entries only, never loaded directly. See "Shared behaviors" below. |
| Client JS | `src/**/*.client.ts` → `public/js/**/*.client.js` (mirrors `src/`) | TypeScript type-checked by `tsconfig.client.json`, then bundled by `scripts/build-client.mjs` (esbuild) into one classic IIFE per entry (generated, gitignored). Imports inside `src/` are resolved at build time. Each component keeps its browser scripts in its folder: `src/components/todo/index.client.ts` (toggle / delete / add, group add-button label), `drag.client.ts` (drag-and-drop, scoped to `data-todo-panel`; built on pointer events, not HTML5 drag, because Sucrose does not deliver OS-level drag). Reusable `src/components/editable-title/index.client.ts` (hover-pencil inline rename, document-level, binds once per page, emits `editable-title:change`; `multiline` titles such as card descriptions take Enter/Shift+Enter as line breaks, capped at `maxLines` (default 3) and kept at a fixed card height by a clipped wrapper, and save on click-away). Project cards keep their scripts in `src/components/project-card/`: `index.client.ts` (applies a picked colour: sets `--tone`, inactive state, counter), `squares.client.ts` (square toggles and the click-to-edit `N / M` counter), `drag.client.ts` (card reorder via pointer events, started only from the corner bracket; hexagon numbers renumber to match the new order after each drop). The reusable `src/components/color-palette/` (swatch popup opened from its slot trigger, dispatches `color-palette:pick`) keeps its script in `index.client.ts`. Page-wide behavior lives in `src/client/app.client.ts` (accent squares). MAIN CARD scripts live in `src/components/main-card/index.client.ts` (lecture toggle, rename, delete, add, hexagon letter and colour through the shared `ColorPalette`, progress ring). The state is in memory only; localStorage persistence is planned as a separate service. Components load their scripts with `<script is:inline src="./js/...">`. |

### Shared components

- `board-frame/` (`BoardFrame`) — the outer frame between the page background and `<main>`; both pages use it.
- `display-switch/` (`DisplaySwitch`) — the fixed bottom-right link to the other page (see above).

### Page layout (`index.astro`)

`<main>` is 2322x1252 and centered on the body canvas. Three groups:

1. Left panel (1444px): `Header`, `MainCard`, two `CardsRow` (`projectCards`, `extraCards`).
2. Middle panel: `TailwindRoadmapPanel`.
3. Footer under 1 + 2: `footer-stats/` (`FooterStats`). Dynamic stats (1444px wide, ending at the 20px gap between panels 1 and 2) are draggable by their grip and deletable from their palette. "+ Add stat" lives in the header board menu (`card-menu/`). The fixed quote ("One more step. Every day.", `footer-quote/`) sits right of that gap; its icon, colour and text are editable, but it cannot be dragged or deleted.
4. Right panel (382px, full height): `AccentMasteryPanel`.

### Data files -> components

| Data file | Exports | Rendered by |
| --- | --- | --- |
| `lectures.ts` | `lectures`, `lectureColumns` (split 5 / rest) | `MainCard` -> `LectureColumn` -> `LectureBullet` |
| `projectCards.ts` | `projectCards`, `extraCards` | `project-card/CardsRow.astro` -> `project-card/index.astro` -> `Hexagon`, `Squares`, `Counter` |
| `roadmapSteps.ts` | `roadmapSteps` | `tailwind-roadmap-panel` -> `step-item` (shape `square`) |
| `longList2Steps.ts` | `accentSteps` | `long-list2-panel` -> `step-item` (shape `circle`) |
| `footerStats.ts` | `footerStats`, `footerQuote` | `FooterStats` |
| `todoList.ts` | `todoGroups` (group keys/titles, display order), `todoTasks` | `index.astro` -> `Group.astro` -> `Item.astro` |

`Header` and `ProgressRing` have no list data. `ProgressRing` exposes `data-progress-ring` / `data-progress-circumference`, which `app.js` reads.

## How to change things

- **Add/remove/edit a list item** (lecture, card, roadmap step, accent step, footer stat): edit the matching array in `src/data/`. Do not duplicate markup. Follow the existing entry shape (the interface at the top of the file).
- **Progress squares**: `squares` arrays use class suffixes — `f-c`/`f-g`/`f-p` (filled cyan/green/purple), `e-c`/`e-g`/`e-p` (empty, tinted), `''` (plain empty). Use `Array(n).fill(...)` and spread to mix.
- **Change how an item looks**: edit its `.astro` component (`*Item.astro`, `LectureBullet`, etc.).
- **Change a panel's layout or size / reorder panels**: edit `index.astro` or that panel's component. Sizes are fixed px values; keep the total within the 2322x1252 `<main>`.
- **Add a new data-driven block**: create `src/data/x.ts` (interface + array), an item component and a panel component in `src/components/`, then import it in `index.astro`.
- **Shared styles**: add reusable classes to `src/style.css`; otherwise use Tailwind utilities inline.
- **Interactive behavior**: component behavior lives in `src/components/<name>/<name>.client.ts`, next to its `.astro` markup. MAIN CARD behavior lives in `src/components/main-card/index.client.ts`, and accent squares in `src/client/app.client.ts`. They rely on `data-*` hooks and class names (`data-lecture`, `data-lecture-toggle`, `data-lecture-list`, `data-lecture-count`, `data-progress-ring`, `.dot`, `.dot-on`; `data-todo-*` for the TODO files). If you rename those in components or CSS, update the script too. Run `npm run build:client` (or `dev`/`build`) to regenerate `public/js/`.
- **Static text with no data file** (titles, header): edit the component directly.

## Behavior notes

- Clicking a lecture's dot or its text toggles its state (`.dot-on`) and updates the `completed / total` counter and the progress ring. Each lecture has a gear (on hover) that opens a menu: move up/down within its column, Edit (rename), and Delete (asks for an inline "Confirm delete" first). Lectures can also be added from the board menu (`+ Add bullet` expands "Add to left" / "Add to right", using the `<template data-lecture-template>`). The mission title (`TAILWIND CSS FROM SCRATCH`) wraps onto up to two lines and then shows an ellipsis (`EditableTitle` `lineClamp`), pushing the content below it down. The lecture list has a fixed height (198px, `LectureColumn.astro`): rows keep a five-slot pitch, and with more than five they shrink to fit, so the panel's height never changes. Clicking the hexagon opens the `ColorPalette` with colours, a separator, and an A–Z letter grid: the colour sets `--tone` on the whole mission panel (title, "11 LECTURES" line, lecture dots, progress ring), and a letter sets the glyph (`color-palette:letter`). Everything is in memory only for now: a reload resets lectures, letter, and colour to `src/data/lectures.ts`.
- The initial active state comes from `active` in `lectures.ts`, rendered by `LectureBullet`.
- Clicking a progress square in a project card fills squares 1 through the clicked one and updates the card's counter. Clicking the last filled square clears it and the squares after it.
- Clicking a card's hexagon opens a colour palette popup (the six templates plus four blue variants). Picking a swatch sets the card's `--tone`.
- Clicking a card's `N / M` counter edits it inline. Typing `3 / 9` sets the total to 9 and fills the first three squares. Escape reverts.
- Project cards can be dragged to reorder them within the row, but only from the corner bracket (`data-drag-handle` in `Ribbon.astro`). Card and TODO drags are guarded so typing in editable text does not start a drag; TODO rows drag only from their grip.
- Footer stat labels and values are editable inline with the hover pencil (`EditableTitle` in `src/components/footer-stats/index.astro`); their starting values come from `footerStats.ts`. Each stat's icon opens the same `ColorPalette` (placed `up`) with a separated grid of icons from `footerIcons`. A picked colour sets `--tone` on the stat, which colours both icon and label. `src/components/footer-stats/index.client.ts` swaps the icon path (`color-palette:icon`) and sets `--tone` (`color-palette:pick`). Footer picks are not persisted yet. Roadmap/accent progress is static and not computed from lectures.
- The TODO LIST panel has a fixed size (it takes the height of the left column). Its content sits in an absolutely positioned box (`absolute inset-5`), so adding many tasks never stretches the layout. The "TODO LIST" title stays pinned and the groups live in a `data-todo-scroll` container with `overflow-y-auto` (thin scrollbar), so extra tasks are reached by scrolling (mouse wheel). Adding a task scrolls it into view (`scrollIntoView({ block: 'nearest' })` in `src/components/todo/index.client.ts`). Do not make the container size itself from its content, or the layout will stretch again.

## Desktop wallpaper engine: Sucrose

The board runs on the desktop with **[Sucrose Wallpaper Engine](https://github.com/Taiizor/Sucrose)**. It needs **keyboard input**: the "+" button in each TODO LIST group shows a text box for a new task name, and many engines only forward the mouse. Typing into that text box has been confirmed to work in Sucrose.

### Setup

1. In Sucrose's Portal, create a **Web** wallpaper and point it at `dist/index.html` (run `npm run build` first). Sucrose copies the whole folder that contains the entry file, so use the root `dist/index.html`. The build is flat, so `wide-display.html` is copied with it and the display switch between the two pages works (it needs the explicit `.html` file links; see "Commands" above).
2. Check `Settings -> Wallpaper -> Input Mode` is `MouseKeyboard` (the default).
3. **Turn on `Settings -> Wallpaper -> Hide desktop icons`.** Sucrose forwards key presses to the page but they also reach Windows Explorer, which treats them as desktop typing: letters jump to (select) the icon starting with that letter and Enter launches it. A page cannot block that, and Sucrose has no setting to swallow the keys, so with icons visible, typing a task name can open applications. With the icons hidden there is nothing to select. (Alternatives considered: emptying the Desktop folders, an AutoHotkey script to discard desktop keystrokes, or a standalone window app. None were needed.)
4. Click the desktop background (not an icon) before typing.
5. After changing the project, run `npm run build` and re-create the wallpaper (the copy is a snapshot). A **Url** wallpaper pointing at the dev server (`http://localhost:4321/`) is the alternative for live editing.

### Engines that were tried and dropped

| Engine | Why it was dropped |
| --- | --- |
| Octos | Forwards only mouse input to the wallpaper (WebView2 cannot receive key input). Keyboard support is an open feature request ([underpig1/octos#12](https://github.com/underpig1/octos/issues/12)); the latest release (v1.0.0, Aug 2025) predates the one keyboard commit, and on `master` the keyboard hook is disabled. Typing into the task text box did nothing on the desktop, while it works in a normal browser. |
| Lively Wallpaper | It has a keyboard option (`Settings -> Wallpaper -> Interaction -> Wallpaper Input -> Keyboard`) but stopped working for the project owner at some point, so it was not reliable. |
| Wallpaper Engine | Not an option: its docs state web wallpapers never receive `keydown`/`keyup`, so users cannot type into text fields. |

The Octos packaging that used to live in this repo (`manifest.json`, `config.json`, `OCTOS_INTEGRATION.md`, `scripts/package-octos.js`, the `package-octos` npm script and the `archiver` dev dependency) was removed. Do not re-add engine-specific packaging unless the engine changes again.

### Notes

- The browser (`npm run dev`) always works for typing; only the desktop engines can be a problem. Do not "fix" the text box in code for this reason.
- Tasks added or deleted in the TODO LIST are not saved. A reload (or an engine restart) resets them to `src/data/todoList.ts`.
- If Sucrose ever stops working, a fallback is to run the dashboard as a standalone borderless window pinned to the bottom of the desktop: a normal window receives keyboard input without any input forwarding.

## Conventions

- 4-space indentation in `.ts` / `.astro`, single quotes in TS.
- Comment above each data array: "Edit this list to ... — the component renders straight from it."
- TypeScript is strict-ish (`tsconfig.json`); keep data typed with the file's interface.
- Always write new code in TypeScript, never plain JS. Browser scripts are `*.client.ts` files that compile to `public/js/**/*.client.js` via `tsconfig.client.json` (`npm run build:client`, run automatically by `dev` and `build`).
- Client scripts are loaded as classic scripts (ES modules are blocked on `file://`). Write `import` freely in `src/` (for example from `src/behaviors/`); esbuild bundles each `*.client.ts` entry into a single IIFE, so the output has no `import`/`export`. Never add a `<script type="module">`.
- Bind-once guard: every entry that binds document-level or shared listeners checks and sets `document.documentElement.dataset.<name>Bound`, so a second bundle copy cannot double-bind.
- Component folder structure (`src/components/<name>/`, same for every component, even one-file components like `board-frame/index.astro`; do not leave new components loose in `src/components/`):
  - `index.astro`: the root. Pages import this file.
  - `<Part>.astro`: child parts, PascalCase, next to `index.astro`.
  - `index.client.ts`: behavior for `index.astro`, loaded by it.
  - `<part>.client.ts`: behavior for a part, lowercase version of its `.astro` name, loaded by that part.
  - `<purpose>.client.ts` (e.g. `drag.client.ts`): behavior spanning several parts, named by what it does, loaded by the root.
  - Load each script with `<script is:inline src="./js/components/<name>/<file>.client.js" defer>`. Use `document.currentScript` to find a part's own root when several instances could interfere.
- Keep client behavior inside its component folder. Only page-wide behavior goes in `src/client/*.client.ts`.
- Logic shared by two or more components goes in `src/behaviors/` (one file per interaction), not copied into each `*.client.ts`. Components keep only the thin wiring: their selectors, events and component-specific rules.

## Shared behaviors (`src/behaviors/`)

Why: the browser scripts were copy-pasting the same drag, popover and palette code. Shared code lives in one place, and each component's script just configures it. Why a bundle: the build bundles `*.client.ts` with esbuild (`scripts/build-client.mjs`) so `import` works in `src/` while the output stays a plain classic script that runs on `file://` and in Sucrose.

| File | Purpose | Used by |
| --- | --- | --- |
| `pointer-drag.ts` | `createPointerDrag({ item, container, handle, onDragStart, onDrop, onDragEnd })`. Pointer-event drag (Sucrose does not deliver HTML5 drag): 5px threshold, reorders by mouse side, drops on empty container space to append, suppresses the click after a drag. | `footer-stats/drag.client.ts`, `project-card/drag.client.ts` |
| `popover.ts` | `createPopoverGroup({ root, toggle, panel, onClose })`. Toggle, close on outside click and Escape, returns `closeAll`. | `card-menu/index.client.ts`, `color-palette/index.client.ts` |
| `palette-target.ts` | `bindPaletteTarget({ target, icon, onPick })`. Applies `color-palette:pick` (sets `--tone`) and `color-palette:icon` (swaps the icon path). | `footer-stats`, `footer-quote`, `project-card` `index.client.ts` |
| `clone-template.ts` | `bindTemplateAdd({ trigger, target, template, onAdded })`. Clones a `<template>` into a list on click. | `footer-stats/index.client.ts`, `project-card/add-card.client.ts` |

Not shared: `todo/drag.client.ts` uses its own model (ghost copy and autoscroll).

Build: `npm run build:client` runs `tsc -p tsconfig.client.json` (type-check only, `noEmit`) and then `scripts/build-client.mjs`, which bundles every `src/**/*.client.ts` into `public/js/` with the same relative path. The `<script is:inline src="./js/...">` paths therefore do not change.
- After changes, run `npm run build` to verify.
- Don't create extra documentation files unless asked; keep `README.md` (user-facing) and this file in sync when structure changes.
