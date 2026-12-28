# GEMINI.md — Build Log for Dynamic `/Contents` Site Generation

This file documents everything done to build the static Astro + Starlight site directly from every file in `Contents/` without modifying `Contents/` or `README.md`.

## 1. Inventory of `/Contents`

### Subfolders (5)
- `Contents/Unit 1 (Basics)`
- `Contents/Unit 2 (Operations)`
- `Contents/Unit 3 (Control Structures)`
- `Contents/Unit 4 (Data Structures)`
- `Contents/Unit 5 (Functions)`

### Files (10 total)
| File Path | Type | Status | Generated URL |
| --- | --- | --- | --- |
| `Contents/.DS_Store` | macOS metadata (binary) | **Skipped** (hidden/OS metadata file) | — |
| `Contents/Information Page.md` | Markdown (`.md`) | Built | `/PythonLearningWebsite/information-page/` |
| `Contents/Unit 1 (Basics)/Casting.md` | Markdown (`.md`) | Built | `/PythonLearningWebsite/unit-1-basics/casting/` |
| `Contents/Unit 1 (Basics)/Data Types.md` | Markdown (`.md`) | Built | `/PythonLearningWebsite/unit-1-basics/data-types/` |
| `Contents/Unit 1 (Basics)/Input and Output.md` | Markdown (`.md`) | Built | `/PythonLearningWebsite/unit-1-basics/input-and-output/` |
| `Contents/Unit 1 (Basics)/Variables.md` | Markdown (`.md`) | Built | `/PythonLearningWebsite/unit-1-basics/variables/` |
| `Contents/Unit 2 (Operations)/placeholder.md` | Markdown (`.md`, 0 bytes) | Built (placeholder note added in generated copy) | `/PythonLearningWebsite/unit-2-operations/placeholder/` |
| `Contents/Unit 3 (Control Structures)/placeholder.md` | Markdown (`.md`, 0 bytes) | Built (placeholder note added in generated copy) | `/PythonLearningWebsite/unit-3-control-structures/placeholder/` |
| `Contents/Unit 4 (Data Structures)/placeholder.md` | Markdown (`.md`, 0 bytes) | Built (placeholder note added in generated copy) | `/PythonLearningWebsite/unit-4-data-structures/placeholder/` |
| `Contents/Unit 5 (Functions)/placeholder.md` | Markdown (`.md`, 0 bytes) | Built (placeholder note added in generated copy) | `/PythonLearningWebsite/unit-5-functions/placeholder/` |

**File types found:** `.md` (9 files) and `.DS_Store` (1 macOS metadata file).

## 2. Files Changed / Added

- **Added `scripts/sync-contents.mjs`** — Zero-dependency Node.js script (uses only `node:fs`, `node:path`, `node:url`) that:
  - Recursively scans `Contents/` without moving, renaming, or editing any source file.
  - Skips dotfiles/OS metadata files (e.g., `.DS_Store`, `Thumbs.db`, `desktop.ini`) and any unsupported extensions, logging every skipped file and reason.
  - Copies each supported Markdown file (`.md`, `.mdx`, `.markdown`, `.mdown`, `.mkdn`, `.mkd`, `.mdwn`) into `.generated/docs/`, preserving the folder structure as clean URL slugs.
  - Injects minimal YAML frontmatter (`title`, `description`) into the generated copy when missing (preserving existing frontmatter if present).
  - Normalizes capitalized code fence languages (such as ```` ```Python ```` → ```` ```python ````) in the generated copy so Shiki syntax highlighting works cleanly.
  - Adds a short placeholder note in the generated copy for completely empty (0-byte) files.
  - Generates `.generated/docs/index.md` linking to every generated page grouped by its folder hierarchy.
  - Generates `.generated/sidebar.json` so Starlight's navigation sidebar automatically reflects the exact folder structure and files in `Contents/`.
- **Updated `src/content.config.ts`** — Switched the `docs` collection loader to Astro's built-in `glob()` pointing at `./.generated/docs`.
- **Updated `astro.config.mjs`** — Loaded Starlight's `sidebar` dynamically from `.generated/sidebar.json`.
- **Updated `package.json`** — Added `"sync"` and hooked `node scripts/sync-contents.mjs` into both `"dev"` and `"build"` scripts (so GitHub Actions via `.github/workflows/deploy.yml` runs it automatically too).
- **Updated `.gitignore`** — Added `.generated/` so temporary build output is not committed.
- **Untouched:** `Contents/` (all original files intact) and `README.md`.

## 3. Dependencies Added

**None.** Everything uses Astro's built-in `glob` loader and Node.js standard library modules.

## 4. Build & Preview Commands

Run locally from the repository root:

```bash
# Sync Contents/ only (optional; runs automatically with dev/build)
npm run sync

# Start local dev server
npm run dev

# Build production static site into dist/ and preview locally (includes Pagefind search)
npm run build && npm run preview
```

## 5. Build Verification Results

- `npm run build` completed cleanly with **0 errors**:
  - `[sync-contents] Generated 9 content page(s) + 1 index page.`
  - `[sync-contents] Skipped 1 file(s): Contents/.DS_Store (Hidden/OS metadata file)`
  - `dist/` contains **11 HTML files**:
    - 9 pages matching all 9 `.md` files in `Contents/`
    - 1 generated navigation index page (`dist/index.html`)
    - 1 error page (`dist/404.html`)
  - Pagefind indexed all 11 HTML files and generated `sitemap-index.xml`.
- Verified sidebar and index links resolve with the `/PythonLearningWebsite/` base path.
- Confirmed `Contents/` and `README.md` were not modified.
