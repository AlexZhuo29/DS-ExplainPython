# Python Teaching Website

This repository contains a static website for teaching **Python 3** to absolute **beginners**, built with [Astro](https://astro.build/) and the [Starlight](https://starlight.astro.build/) documentation theme. It is **NOT** a complete dictionary for all the information on Python.

The static site scaffolding was developed with the use of **Gemini** and **Antigravity**. The learning content was created by the individuals listed below.

## Local Development

Install dependencies (first time only):

```bash
npm install
```

Start the local dev server with hot reload:

```bash
npm run dev
```

## Production Build & Search Testing

Starlight's built-in **Pagefind** search index is only generated during a production build. To test search and verify the exact static output that GitHub Pages deploys, run:

```bash
npm run build && npm run preview
```

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which builds `dist/` with `withastro/action` and deploys using `actions/deploy-pages` on every push to `main`.

1. In your GitHub repository, open **Settings -> Pages**.
2. Under **Build and deployment -> Source**, select **GitHub Actions**.
3. Push to `main` (or trigger the **Deploy to GitHub Pages** workflow manually from the **Actions** tab).

### Repository URL & `base` Configuration

In `astro.config.mjs`:

- Update `site` to `https://<username>.github.io` (currently set to `https://AlexZhuo29.github.io`).
- Update `base` to `/<repo-name>` (currently set to `/PythonLearningWebsite`) for a project repository.
- **Remove the `base` line completely** if you deploy to a user/organization site (`https://<username>.github.io`) or a custom domain.
- Update the `social` GitHub `href` link if you fork or rename this repository.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
├── astro.config.mjs               # Site, base, Shiki/Expressive Code, and sidebar config
├── src/
│   ├── components/
│   │   └── Checkpoint.astro       # Reusable interactive quiz component for MDX
│   ├── content/docs/
│   │   ├── index.mdx              # Landing page
│   │   ├── 01-getting-started/    # index.md, variables.md
│   │   ├── 02-control-flow/       # conditionals.md, loops.md
│   │   └── 03-functions/          # scope.md, practice-quiz.mdx
│   ├── content.config.ts          # Starlight docs content collection
│   └── styles/custom.css          # Theme palette (light & dark)
└── Contents/                      # Original draft markdown notes (untouched)
```

## Adding Lessons & Interactive Checkpoints

- Add standard lessons as plain `.md` files inside numbered folders under `src/content/docs/` with `title` and `description` frontmatter.
- When a lesson benefits from an interactive multiple-choice question, use `.mdx` and import `<Checkpoint />`:

```mdx
import Checkpoint from '../../../components/Checkpoint.astro';

<Checkpoint
  title="Checkpoint"
  question="What type does input() always return in Python 3?"
  options={['int', 'str', 'bool', 'None']}
  answer={1}
  explanation="input() always returns a string (str), even when the user types digits."
/>
```

## Credit

### Developer
- Alex Zhuo
- Tasnim A Jannat
- Zihao Li
- Alex Chen

### Mentor
- Dr. Yusuf Danisman

### Support
- Queensborough Community College
- Science and Technology Entry Program
