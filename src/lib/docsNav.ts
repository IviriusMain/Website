const metaFiles = import.meta.glob('/src/routes/docs/**/meta.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

const pageFiles = import.meta.glob('/src/routes/docs/**/+page.md', {
  eager: true,
  query: '?raw',
  import: 'default'
});

export interface DocItem {
  id: string;
  path: string;
  title: string;
  description?: string;
}

export interface DocCategory {
  id: string;
  title: string;
  items: DocItem[];
  subcategories: DocCategory[];
}

function parseFrontmatter(content: string): Record<string, string> {
  const normalized = content.replace(/\r\n/g, '\n');
  const yamlMatch = normalized.match(/^---\n([\s\S]*?)\n---/);

  if (!yamlMatch) return {};

  const frontmatter: Record<string, string> = {};

  yamlMatch[1].split('\n').forEach((line) => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > -1) {
      const key = line.substring(0, colonIndex).trim();
      const value = line.substring(colonIndex + 1).trim().replace(/^["'\s]+|["'\s]+$/g, '');
      frontmatter[key] = value;
    }
  });

  return frontmatter;
}

function buildNavigation(): DocCategory[] {
  const allCategories: Record<string, DocCategory> = {};

  Object.keys(metaFiles).forEach((filePath) => {
    const match = filePath.match(/\/docs\/(.+)\/meta\.md$/);
    if (!match) return;

    const fullPath = match[1];
    const meta = parseFrontmatter(metaFiles[filePath] as string);

    allCategories[fullPath] = {
      id: fullPath,
      title: meta.title || fullPath.split('/').pop() || fullPath,
      items: [],
      subcategories: []
    };
  });

  Object.keys(pageFiles).forEach((filePath) => {
    const match = filePath.match(/\/docs\/(.+)\/([^\/]+)\/\+page\.md$/);
    if (!match) return;

    const [, categoryPath, itemId] = match;
    const meta = parseFrontmatter(pageFiles[filePath] as string);

    allCategories[categoryPath]?.items.push({
      id: itemId,
      path: `/docs/${categoryPath}/${itemId}`,
      title: meta.title || itemId,
      description: meta.description
    });
  });

  const rootCategories: DocCategory[] = [];

  Object.keys(allCategories)
    .sort()
    .forEach((path) => {
      const parts = path.split('/');

      if (parts.length === 1) {
        rootCategories.push(allCategories[path]);
      } else {
        allCategories[parts.slice(0, -1).join('/')]?.subcategories.push(allCategories[path]);
      }
    });

  return rootCategories;
}

export const docsOverview = { title: 'Overview', href: '/docs' };

export const docsNavigation = buildNavigation();

export function categoryContains(category: DocCategory, path: string): boolean {
  return (
    category.items.some((i) => i.path === path) ||
    category.subcategories.some((c) => categoryContains(c, path))
  );
}

export function flattenDocs(
  cats: DocCategory[] = docsNavigation,
  trail: string[] = []
): (DocItem & { trail: string[] })[] {
  return cats.flatMap((cat) => [
    ...flattenDocs(cat.subcategories, [...trail, cat.title]),
    ...cat.items.map((i) => ({ ...i, trail: [...trail, cat.title] }))
  ]);
}
