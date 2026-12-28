// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
  // Replace with your GitHub Pages URL: https://<username>.github.io
  site: 'https://AlexZhuo29.github.io',

  // Set this to '/<repo-name>' when deploying to a GitHub project repository.
  // Remove this `base` line completely if deploying to:
  //   - a user/org site (https://<username>.github.io), or
  //   - a custom domain (https://example.com).
  base: '/PythonLearningWebsite',

  integrations: [
    starlight({
      title: 'Python Learning Guide',
      description: 'A beginner-friendly, static guide to learning Python 3 step by step.',
      customCss: ['./src/styles/custom.css'],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          // Replace <username>/<repo-name> if you fork or rename this repository.
          href: 'https://github.com/AlexZhuo29/PythonLearningWebsite',
        },
      ],
      // Expressive Code uses Shiki under the hood for syntax highlighting (including Python),
      // copy-to-clipboard buttons, and automatic light/dark theme switching.
      expressiveCode: {
        themes: ['github-dark', 'github-light'],
        styleOverrides: {
          borderRadius: '0.5rem',
        },
      },
      sidebar: [
        {
          label: 'Getting Started',
          items: [{ autogenerate: { directory: '01-getting-started' } }],
        },
        {
          label: 'Control Flow',
          items: [{ autogenerate: { directory: '02-control-flow' } }],
        },
        {
          label: 'Functions',
          items: [{ autogenerate: { directory: '03-functions' } }],
        },
      ],
    }),
  ],
});
