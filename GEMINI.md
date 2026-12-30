# GEMINI.md — How the Codebase Works

This site is a static **Astro + Starlight** documentation website built directly from the user's own Markdown files inside `Contents/`. No content is authored or stored in `src/content/docs/`—all published pages and sidebar navigation are generated automatically at build time into the gitignored `.generated/` directory.

## High-Level Pipeline

```text
Contents/  ──(scripts/sync-contents.mjs)──►  .generated/docs/ + .generated/sidebar.json
                                                      │
astro.config.mjs + src/content.config.ts ◄────────────┘
        │
        ▼
  astro build  ──►  dist/ (static HTML, CSS, JS, Pagefind search index)
        │
        ▼
scripts/check-routes.mjs  ──►  verifies every route & internal link returns HTTP 200
```

## Configuration & Scripts

### `package.json`
Defines the project scripts and dependencies (`astro` and `@astrojs/starlight`):
- `npm run sync` — Runs `node scripts/sync-contents.mjs` to regenerate `.generated/`.
- `npm run dev` — Syncs `Contents/` and starts the local Astro dev server.
- `npm run build` — Syncs `Contents/` and runs `astro build` to produce `dist/`.
- `npm run preview` — Serves the built `dist/` folder locally.
- `npm run check:routes` — Runs `node scripts/check-routes.mjs` against `dist/`.

### `astro.config.mjs`
Configures Astro and the Starlight integration:
- Reads `.generated/sidebar.json` synchronously at startup (falling back to `[]` if the file does not exist yet).
- Sets `site` (`https://OfficialDelusionalStudios.github.io`) and `base` (`/DS-ExplainPython`) for GitHub Pages project-site deployment.
- Configures Starlight with the site title, description, custom stylesheet (`src/styles/custom.css`), GitHub social link, Expressive Code themes (`github-dark` / `github-light`), and the dynamically loaded `sidebar`.

### `tsconfig.json`
Extends `astro/tsconfigs/strict`, includes `.astro/types.d.ts` and all workspace files, and excludes `dist`.

## Content Sync Engine

### `scripts/sync-contents.mjs`
A zero-dependency Node.js script (uses only `node:fs`, `node:path`, and `node:url`) that translates `Contents/` into Starlight-compatible input without modifying any source files in `Contents/`:

1. **Clean output** — Deletes and recreates `.generated/docs/`.
2. **Recursive scan (`scanDirectory`)** — Walks `Contents/` using natural sorting (`localeCompare` with `numeric: true`), sorting files before subdirectories.
   - Skips dotfiles and OS metadata files (`.DS_Store`, `Thumbs.db`, `desktop.ini`).
   - Skips unsupported extensions (accepts `.md`, `.mdx`, `.markdown`, `.mdown`, `.mkdn`, `.mkd`, `.mdwn`).
   - Logs every skipped file and the reason.
3. **Slug & title derivation (`toSlugSegment`, `toTitle`)** — Normalizes folder and file names into URL-safe lowercase hyphenated slugs (e.g., `Unit 1 (Basics)/1.1 Data Types.md` → `unit-1-basics/1-1-data-types`). If a filename stem is already slug-like (`[a-z0-9_-]+`), converts it to Title Case; otherwise keeps the trimmed stem.
4. **Markdown transformation (`transformMarkdown`)**:
   - Normalizes line endings (`\r\n` → `\n`).
   - Lowercases fenced code block language tags (e.g., ```` ```Python ```` → ```` ```python ````) so Shiki/Expressive Code highlights them correctly.
   - Preserves existing YAML frontmatter when present.
   - Otherwise prepends minimal YAML frontmatter (`title` and `description`), escaping values with `JSON.stringify` (`yamlQuote`).
   - Inserts a short placeholder notice in the generated copy when a source file is completely empty.
5. **Index page generation (`buildIndexSections`)** — Writes `.generated/docs/index.md` linking to every generated page grouped by its folder hierarchy.
6. **Sidebar generation (`buildSidebar`)** — Writes `.generated/sidebar.json` containing an `All Contents (Index)` root link followed by nested folder/file entries matching `Contents/`.

### `src/content.config.ts`
Defines the Starlight `docs` content collection using Astro's built-in `glob()` loader pointing at `./.generated/docs` with pattern `**/[^_]*.{md,mdx,markdown,mdown,mkdn,mkd,mdwn}` and validates frontmatter with `docsSchema()` from `@astrojs/starlight/schema`.

## Route Verification

### `scripts/check-routes.mjs`
A zero-dependency post-build link checker:
- Parses `base` directly from `astro.config.mjs` via regex (`readBasePath`) without evaluating the full config.
- Finds all `.html` files in `dist/` (excluding `404.html`).
- Spins up a temporary local `http.createServer` on `127.0.0.1` (random port) mapping URLs under `base` back to files in `dist/` (`resolveDistFile`, with path-traversal protection via `candidate.startsWith(DIST_DIR)`).
- Extracts unique internal `<a href="...">` links from each page (`extractInternalLinks`), ignoring external schemes, `#` anchors, `mailto:`, `tel:`, and `javascript:`.
- Fetches every page route and internal link, printing HTTP status codes, and exits with code `1` if any return non-200.

## UI Components & Styling

### `src/components/Checkpoint.astro`
An optional interactive multiple-choice quiz component for MDX pages:
- **Props**: `question`, `options` (`string[]`), `answer` (0-based index), `explanation`, and optional `title` (defaults to `'Checkpoint'`).
- **Rendering**: Generates a random accessible `id`, renders lettered option buttons (`A`, `B`, `C`, ...) inside a `role="group"`, and includes a hidden `aria-live="polite"` feedback region.
- **Client script (`initCheckpoints`)**:
  - Guards against double initialization with `data-initialized`.
  - On click, compares `data-option-index` against `data-answer`, sets `data-state="correct" | "incorrect"` on the buttons, and displays the status and explanation (or a hint on incorrect selection).
  - Re-runs on `astro:page-load` to stay compatible with Astro view transitions.
- **Styling**: Scoped CSS using Starlight theme variables (`--sl-color-*`) with light-theme overrides for status text colors.

### `src/styles/custom.css`
Overrides Starlight's CSS custom properties (`--sl-color-accent*`, `--sl-color-white`, `--sl-color-gray-*`, `--sl-color-black`) for both dark (default) and light (`:root[data-theme='light']`) modes using a Python-inspired blue and slate palette, and adds small border-radius/spacing rules for `.starlight-aside` and `.expressive-code`.

## Generated & Ignored Files

- `.generated/` — Recreated on every `sync` / `dev` / `build` run; ignored by `.gitignore`.
- `dist/` — Production build output; ignored by `.gitignore`.
- `.astro/` — Astro generated types; ignored by `.gitignore`.
