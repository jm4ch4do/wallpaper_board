# Wallpaper Board Dashboard

A fixed-size dashboard mockup built with Astro and Tailwind CSS. The interface uses a dark, futuristic layout for tracking development courses, projects, and progress.

## Requirements

- Node.js 18.20.8+ / 20.3+ / 22+
- npm

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Open Directly

After running `npm run build`, open `dist/index.html` directly in a browser — no server required. The build is flat (`index.html`, `wide-display.html`, `js/`, `_astro/` side by side) and rewrites asset URLs to relative paths (via a small `astro:build:done` hook in `astro.config.mjs`), so the stylesheet, scripts and the link between the two pages resolve correctly under `file://` and on any static server.

## Use as a Desktop Wallpaper

The board runs on the desktop with [Sucrose Wallpaper Engine](https://github.com/Taiizor/Sucrose), which forwards keyboard input so the TODO LIST "+" text box works. Run `npm run build`, create a **Web** wallpaper in Sucrose pointing at `dist/index.html`, enable `Hide desktop icons` in Sucrose's wallpaper settings (otherwise typing also selects/launches desktop icons), and click the desktop background before typing. Details and the engines that didn't work (Octos, Lively) are in `docs/PROJECT_CONTEXT.md`.

## Editing the Dashboard

This project is component- and data-driven, so most changes don't require touching raw HTML:

- **Repeated content** (lecture bullets, project cards, roadmap steps, accent-mastery steps, footer stats, TODO LIST groups and tasks) lives in plain TypeScript data files under `src/data/`. Add, remove, or edit an entry there and the corresponding list re-renders automatically.
- **Layout/markup** for each visual block lives in typed `.astro` components under `src/components/`.
- **Page composition** — how components are arranged into the full dashboard — lives in `src/pages/index.astro` (standard) and `src/pages/wide-display.astro` (wide).
- **Client-side behavior** is written in TypeScript, next to the component that owns it. `src/components/todo/` holds `index.client.ts` (TODO LIST toggle, delete and add, group add-button label) and `drag.client.ts` (drag-and-drop). `src/components/project-card/` holds the card's editable counter and squares, and card drag-and-drop, each in its own file. `src/components/color-palette/` is the reusable colour swatch popup (its `index.client.ts` opens it and dispatches `color-palette:pick`, `color-palette:icon` when given an icon list, or `color-palette:letter` when given a letter list). `src/components/footer-stats/index.client.ts` applies the footer's picked colour and icon. `src/components/footer-quote/` is the fixed quote: `index.astro` renders it and `index.client.ts` applies its picked colour and icon. `src/components/project-card/index.client.ts` applies the picked colour to its card. `src/components/editable-title/` is a reusable component with hover-pencil inline rename; its `index.client.ts` binds once per page and emits `editable-title:change`. MAIN CARD behavior (lecture toggles, rename, delete, add, hexagon letter and colour from the palette, progress ring) lives in `src/components/main-card/index.client.ts`; accent squares live in `src/client/app.client.ts`. `npm run build:client` type-checks and then bundles every `src/**/*.client.ts` into a classic script under `public/js/` (esbuild, `scripts/build-client.mjs`), which works identically in dev and when opening the built file directly. Logic shared between components (drag, popovers, palette, template cloning) lives in `src/behaviors/`; see `docs/PROJECT_CONTEXT.md` for what each file does.

### Example: adding a lecture bullet

Edit `src/data/lectures.ts`:

```ts
export const lectures: Lecture[] = [
    // ...
    { number: 12, label: 'New Lecture', active: false },
];
```

Save, and `npm run dev` (or the next build) picks it up automatically — no markup to duplicate.

## Project Structure

- `src/pages/index.astro`, `src/pages/wide-display.astro` — compose the dashboard from components.
- `src/layouts/BaseLayout.astro` — the shared `<html>`/`<head>`/`<body>` shell and stylesheet import.
- `src/components/*.astro` — one component per visual block (header, main card, cards row, roadmap panels, footer, accent mastery) plus small reusable pieces (bullet, card, roadmap/accent step, board frame, display switch). Blocks with several parts get a folder following the convention in `docs/PROJECT_CONTEXT.md`: the TODO LIST lives in `src/components/todo/` (`index.astro`, `Group.astro`, `Item.astro`).
- `src/data/*.ts` — typed data lists that drive the repeated content.
- `src/style.css` — Tailwind import and reusable dashboard styles (dots, squares, section/project titles).
- `src/behaviors/*.ts` — reusable browser interactions (pointer drag, popover, palette target, template clone) imported by the component scripts.
- `src/**/*.client.ts` → `public/js/**/*.client.js` — TypeScript browser scripts, each in its component folder (TODO files under `src/components/todo/`) plus page-wide `src/client/app.client.ts`, type-checked by `tsconfig.client.json` and bundled by `scripts/build-client.mjs` into the build output.
- `astro.config.mjs` — Tailwind Vite plugin, flat build output, and the relative-asset-path rewrite used for direct file opening.

The lecture bullets are interactive. Clicking a lecture toggles its active state, and the progress graph updates to show the number of active lectures out of the total. Each lecture has a gear menu to move it up or down, rename it, or delete it (with a confirm), and you can add lectures from the board menu (the lecture list has a fixed height: five lectures fill it, and extra lectures make the rows closer together), and pick the hexagon letter and colour; the colour applies to the whole mission panel. The state is in memory only for now and resets on reload.
