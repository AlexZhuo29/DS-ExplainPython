import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONTENTS_DIR = path.join(ROOT_DIR, 'Contents');
const GENERATED_DIR = path.join(ROOT_DIR, '.generated');
const DOCS_OUT_DIR = path.join(GENERATED_DIR, 'docs');
const SIDEBAR_OUT_PATH = path.join(GENERATED_DIR, 'sidebar.json');

const MARKDOWN_EXTENSIONS = new Set([
  '.md',
  '.mdx',
  '.markdown',
  '.mdown',
  '.mkdn',
  '.mkd',
  '.mdwn',
]);

const IGNORED_FILENAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

/**
 * Convert a folder or file name (without extension) into a URL-safe slug segment.
 * Preserves natural readability while avoiding spaces and parentheses in URLs.
 */
function toSlugSegment(name) {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'page';
}

/**
 * Derive a readable page title from a filename (without extension).
 */
function toTitle(stem) {
  if (/^[a-z0-9_-]+$/.test(stem)) {
    return stem
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return stem.trim();
}

/**
 * Escape a string for safe inclusion inside a double-quoted YAML scalar.
 */
function yamlQuote(value) {
  return JSON.stringify(String(value));
}

/**
 * Natural sort so "Unit 2" comes before "Unit 10".
 */
const naturalCompare = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

/**
 * Recursively walk a directory and return sorted entries preserving structure.
 */
function scanDirectory(dirPath, relParts = [], report = { pages: [], skipped: [] }) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) => {
    // Files before folders or folders after files; natural sort within each group
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? 1 : -1;
    return naturalCompare(a.name, b.name);
  });

  const node = {
    label: relParts.length > 0 ? relParts[relParts.length - 1] : 'Contents',
    relParts,
    files: [],
    subdirs: [],
  };

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const entryRelParts = [...relParts, entry.name];
    const relPath = entryRelParts.join('/');

    if (IGNORED_FILENAMES.has(entry.name) || entry.name.startsWith('.')) {
      report.skipped.push({
        path: `Contents/${relPath}`,
        reason: 'Hidden/OS metadata file',
      });
      continue;
    }

    if (entry.isDirectory()) {
      const childNode = scanDirectory(fullPath, entryRelParts, report);
      node.subdirs.push(childNode);
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!MARKDOWN_EXTENSIONS.has(ext)) {
      report.skipped.push({
        path: `Contents/${relPath}`,
        reason: `Unsupported file type (${ext || 'no extension'})`,
      });
      continue;
    }

    const stem = path.basename(entry.name, path.extname(entry.name));
    const slugParts = [...relParts.map(toSlugSegment), toSlugSegment(stem)];
    const slug = slugParts.join('/');
    const title = toTitle(stem);
    const folderPath = relParts.join(' / ');

    const pageInfo = {
      sourcePath: fullPath,
      relPath: `Contents/${relPath}`,
      slugParts,
      slug,
      title,
      folderPath,
      ext,
    };

    node.files.push(pageInfo);
    report.pages.push(pageInfo);
  }

  return node;
}

/**
 * Prepare Markdown content for Starlight without altering the original file.
 * - Preserves existing YAML frontmatter if present (only ensures title exists).
 * - Prepends minimal frontmatter when missing.
 * - Normalizes capitalized ```Python fences to ```python for Shiki highlighting.
 * - Adds a brief placeholder note only when the source file is completely empty.
 */
function transformMarkdown(raw, pageInfo) {
  const normalizedLines = raw.replace(/\r\n/g, '\n');

  // Normalize fence language casing (e.g., ```Python -> ```python)
  const withNormalizedFences = normalizedLines.replace(
    /^```([A-Za-z0-9_+-]+)/gm,
    (_, lang) => `\`\`\`${lang.toLowerCase()}`,
  );

  const hasFrontmatter = /^---\n[\s\S]*?\n---\n?/.test(withNormalizedFences);
  if (hasFrontmatter) {
    return withNormalizedFences;
  }

  const body = withNormalizedFences.trim();
  const description = pageInfo.folderPath
    ? `${pageInfo.title} — ${pageInfo.folderPath}`
    : `${pageInfo.title} — Python Learning Guide`;

  const frontmatter = [
    '---',
    `title: ${yamlQuote(pageInfo.title)}`,
    `description: ${yamlQuote(description)}`,
    '---',
    '',
  ].join('\n');

  if (!body) {
    return `${frontmatter}> *This page is currently a placeholder. Add content to \`${pageInfo.relPath}\` and rebuild to update it automatically.*\n`;
  }

  return `${frontmatter}${withNormalizedFences}\n`;
}

/**
 * Build Starlight sidebar items recursively from the scanned folder tree.
 */
function buildSidebar(node) {
  const items = [];

  for (const file of node.files) {
    items.push({
      label: file.title,
      link: `/${file.slug}/`,
    });
  }

  for (const subdir of node.subdirs) {
    const childItems = buildSidebar(subdir);
    if (childItems.length > 0) {
      items.push({
        label: subdir.label,
        items: childItems,
      });
    }
  }

  return items;
}

/**
 * Build Markdown sections for the generated index/navigation page.
 */
function buildIndexSections(node, depth = 2) {
  const lines = [];
  const headingPrefix = '#'.repeat(Math.min(depth, 6));

  if (node.files.length > 0) {
    if (node.relParts.length === 0) {
      lines.push(`${headingPrefix} General`, '');
    }
    for (const file of node.files) {
      lines.push(`- [${file.title}](./${file.slug}/)`);
    }
    lines.push('');
  }

  for (const subdir of node.subdirs) {
    lines.push(`${headingPrefix} ${subdir.label}`, '');
    const childLines = buildIndexSections(subdir, depth + 1);
    if (childLines.length > 0) {
      lines.push(...childLines);
    } else {
      lines.push('- *No content files yet.*', '');
    }
  }

  return lines;
}

function main() {
  if (!fs.existsSync(CONTENTS_DIR)) {
    throw new Error(`Contents directory not found at: ${CONTENTS_DIR}`);
  }

  fs.rmSync(DOCS_OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(DOCS_OUT_DIR, { recursive: true });

  const report = { pages: [], skipped: [] };
  const tree = scanDirectory(CONTENTS_DIR, [], report);

  // Write generated Markdown page for every supported file in Contents/
  for (const page of report.pages) {
    const raw = fs.readFileSync(page.sourcePath, 'utf8');
    const output = transformMarkdown(raw, page);
    const outFile = path.join(DOCS_OUT_DIR, ...page.slugParts) + page.ext;
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, output, 'utf8');
  }

  // Generate index/navigation page linking to every file, preserving folder structure
  const indexLines = [
    '---',
    'title: "Python Learning Guide"',
    'description: "Complete navigation index generated automatically from the Contents folder."',
    '---',
    '',
    'This site is generated directly from every Markdown file in the `Contents/` folder. Adding, editing, or removing files there updates the site on the next build.',
    '',
    ...buildIndexSections(tree, 2),
  ];
  fs.writeFileSync(path.join(DOCS_OUT_DIR, 'index.md'), indexLines.join('\n'), 'utf8');

  // Generate Starlight sidebar config JSON
  const sidebar = [
    { label: 'All Contents (Index)', link: '/' },
    ...buildSidebar(tree),
  ];
  fs.writeFileSync(SIDEBAR_OUT_PATH, JSON.stringify(sidebar, null, 2), 'utf8');

  console.log(`[sync-contents] Generated ${report.pages.length} content page(s) + 1 index page.`);
  if (report.skipped.length > 0) {
    console.log(`[sync-contents] Skipped ${report.skipped.length} file(s):`);
    for (const item of report.skipped) {
      console.log(`  - ${item.path} (${item.reason})`);
    }
  }
}

main();
