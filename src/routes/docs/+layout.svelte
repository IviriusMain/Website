<script lang="ts">
  import * as Fluent from "fluent-svelte";
  import { afterNavigate } from "$app/navigation";
  import { page } from '$app/state';
  import './markdown.css';

  let { children } = $props();

  function slideDown(node: HTMLElement, { duration = 150 }) {
    const height = node.scrollHeight;
    return {
      duration,
      css: (t: number) => {
        const eased = 1 - Math.pow(1 - t, 2.4);
        return `height: ${eased * height}px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end;`;
      }
    };
  }

  // Dynamically import all meta.md and +page.md files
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

  interface DocItem {
    id: string;
    path: string;
    title: string;
    description?: string;
  }

  interface DocCategory {
    id: string;
    title: string;
    items: DocItem[];
    subcategories: DocCategory[];
    expanded: boolean;
  }

  // Parse frontmatter from markdown content
  function parseFrontmatter(content: string): Record<string, string> {
    // Normalize line endings to handle both \n and \r\n
    const normalized = content.replace(/\r\n/g, '\n');
    
    // Match frontmatter with --- delimiters
    const yamlMatch = normalized.match(/^---\n([\s\S]*?)\n---/);
    
    if (!yamlMatch) {
      return {};
    }
    
    const frontmatter: Record<string, string> = {};
    const lines = yamlMatch[1].split('\n');
    
    lines.forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > -1) {
        const key = line.substring(0, colonIndex).trim();
        let value = line.substring(colonIndex + 1).trim();
        // Remove quotes and extra whitespace
        value = value.replace(/^["'\s]+|["'\s]+$/g, '');
        frontmatter[key] = value;
      }
    });
    
    return frontmatter;
  }

  // Build navigation structure from file system
  function buildNavigation(): DocCategory[] {
    const allCategories: Record<string, DocCategory> = {};

    // First pass: create all categories from meta.md files
    Object.keys(metaFiles).forEach(filePath => {
      // Match both top-level and nested categories
      const match = filePath.match(/\/docs\/(.+)\/meta\.md$/);
      if (match) {
        const fullPath = match[1]; // e.g., "general" or "rebound/apps"
        const content = metaFiles[filePath] as string;
        const meta = parseFrontmatter(content);
        
        allCategories[fullPath] = {
          id: fullPath,
          title: meta.title || fullPath.split('/').pop() || fullPath,
          items: [],
          subcategories: [],
          expanded: false
        };
      }
    });

    // Second pass: add items from +page.md files
    Object.keys(pageFiles).forEach(filePath => {
      // Match pages at any depth: /docs/{category}/{item}/+page.md or /docs/{cat}/{subcat}/{item}/+page.md
      const match = filePath.match(/\/docs\/(.+)\/([^\/]+)\/\+page\.md$/);
      if (match) {
        const [, categoryPath, itemId] = match;
        const content = pageFiles[filePath] as string;
        const meta = parseFrontmatter(content);
        
        if (allCategories[categoryPath]) {
          allCategories[categoryPath].items.push({
            id: itemId,
            path: `/docs/${categoryPath}/${itemId}`,
            title: meta.title || itemId,
            description: meta.description
          });
        }
      }
    });

    // Third pass: organize into hierarchy
    const rootCategories: DocCategory[] = [];
    const categoryPaths = Object.keys(allCategories).sort();

    categoryPaths.forEach(path => {
      const parts = path.split('/');
      
      if (parts.length === 1) {
        // Top-level category
        rootCategories.push(allCategories[path]);
      } else {
        // Nested category - find parent
        const parentPath = parts.slice(0, -1).join('/');
        if (allCategories[parentPath]) {
          allCategories[parentPath].subcategories.push(allCategories[path]);
        }
      }
    });

    return rootCategories;
  }

  let navigation = $state(buildNavigation());

  function toggleCategory(categoryId: string) {
    const toggle = (cat: DocCategory) => {
      if (cat.id === categoryId) cat.expanded = !cat.expanded;
      cat.subcategories.forEach(toggle);
    };
    navigation.forEach(toggle);
  }

  let currentPath = $derived(page.url.pathname.replace(/\/$/, '') || '/');

  function flatten(cats: DocCategory[], trail: string[] = []): (DocItem & { trail: string[] })[] {
    return cats.flatMap(cat => [
      ...flatten(cat.subcategories, [...trail, cat.title]),
      ...cat.items.map(i => ({ ...i, trail: [...trail, cat.title] }))
    ]);
  }

  let allItems = $derived(flatten(navigation));
  let currentIndex = $derived(allItems.findIndex(i => i.path === currentPath));
  let currentPageMeta = $derived(currentIndex >= 0 ? allItems[currentIndex] : null);
  let prevItem = $derived(currentIndex > 0 ? allItems[currentIndex - 1] : null);
  let nextItem = $derived(currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null);

  function expandToCurrent() {
    const walk = (cat: DocCategory): boolean => {
      const hit = cat.items.some(i => i.path === currentPath);
      const inSub = cat.subcategories.map(walk).some(Boolean);
      if (hit || inSub) cat.expanded = true;
      return hit || inSub;
    };
    navigation.forEach(walk);
  }
  expandToCurrent();

  let paneOpen = $state(false);

  afterNavigate(() => {
    expandToCurrent();
    paneOpen = false;
    window.scrollTo({ top: 0 });
  });

  function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') paneOpen = false;
  }

  async function onContentClick(e: MouseEvent) {
    const btn = (e.target as HTMLElement).closest('.code-copy') as HTMLButtonElement | null;
    if (!btn) return;
    const code = btn.closest('.code-block')?.querySelector('code');
    if (!code) return;
    await navigator.clipboard.writeText(code.textContent ?? '');
    btn.textContent = 'Copied';
    setTimeout(() => (btn.textContent = 'Copy'), 1500);
  }
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
  {#if currentPageMeta}
    <title>{currentPageMeta.title} - Ivirius Community</title>
    {#if currentPageMeta.description}
      <meta name="description" content={currentPageMeta.description} />
    {/if}
  {:else}
    <title>Documentation - Ivirius Community</title>
    <meta name="description" content="Ivirius Community documentation" />
  {/if}
  <meta content="Ivirius Community" name="author" />
  <meta content="#6ba4ff" name="theme-color" />
</svelte:head>

{#snippet chevron()}
  <svg class="chevron" width="12" height="12" viewBox="0 0 20 20" fill="var(--fds-text-secondary)" aria-hidden="true">
    <path d="M 2.5 6.875 C 2.5 6.705729 2.561849 6.559245 2.685547 6.435547 C 2.809245 6.31185 2.955729 6.25 3.125 6.25 C 3.294271 6.25 3.440755 6.31185 3.564453 6.435547 L 10 12.861328 L 16.435547 6.435547 C 16.559244 6.31185 16.705729 6.25 16.875 6.25 C 17.04427 6.25 17.190754 6.31185 17.314453 6.435547 C 17.43815 6.559245 17.5 6.705729 17.5 6.875 C 17.5 7.044271 17.43815 7.190756 17.314453 7.314453 L 10.439453 14.189453 C 10.315755 14.313151 10.169271 14.375 10 14.375 C 9.830729 14.375 9.684244 14.313151 9.560547 14.189453 L 2.685547 7.314453 C 2.561849 7.190756 2.5 7.044271 2.5 6.875 Z" />
  </svg>
{/snippet}

{#snippet categoryTree(category: DocCategory)}
  <div class="category">
    <button
      class="category-button"
      aria-expanded={category.expanded}
      onclick={() => toggleCategory(category.id)}
    >
      <span class="category-title">{category.title}</span>
      <span class="chevron-wrap" class:expanded={category.expanded}>{@render chevron()}</span>
    </button>

    {#if category.expanded}
      <div class="category-items" transition:slideDown={{ duration: 250 }}>
        {#each category.subcategories as subcategory}
          {@render categoryTree(subcategory)}
        {/each}
        {#each category.items as item}
          <Fluent.ListItem
            href={item.path}
            selected={currentPath === item.path}
            aria-current={currentPath === item.path ? 'page' : undefined}
          >
            {item.title}
          </Fluent.ListItem>
        {/each}
      </div>
    {/if}
  </div>
{/snippet}

{#snippet navTree()}
  <Fluent.ListItem href="/docs" selected={currentPath === '/docs'}>Home</Fluent.ListItem>
  <div class="nav-divider"></div>
  <nav class="nav-categories" aria-label="Documentation">
    {#each navigation as category}
      {@render categoryTree(category)}
    {/each}
  </nav>
{/snippet}

<div class="docs-layout">
  <aside class="docs-sidebar">
    {@render navTree()}
  </aside>

  <button
    type="button"
    class="docs-topbar"
    aria-haspopup="dialog"
    aria-expanded={paneOpen}
    onclick={() => (paneOpen = true)}
  >
    <span class="crumbs">
      {#if currentPageMeta}
        <span class="crumb-trail">{currentPageMeta.trail.join(' › ')}</span>
        <span class="crumb-title">{currentPageMeta.title}</span>
      {:else}
        <span class="crumb-title">Documentation</span>
      {/if}
    </span>
    <svg width="12" height="12" viewBox="0 0 20 20" fill="var(--fds-text-secondary)" aria-hidden="true">
      <path d="M 2.5 6.875 C 2.5 6.705729 2.561849 6.559245 2.685547 6.435547 C 2.809245 6.31185 2.955729 6.25 3.125 6.25 C 3.294271 6.25 3.440755 6.31185 3.564453 6.435547 L 10 12.861328 L 16.435547 6.435547 C 16.559244 6.31185 16.705729 6.25 16.875 6.25 C 17.04427 6.25 17.190754 6.31185 17.314453 6.435547 C 17.43815 6.559245 17.5 6.705729 17.5 6.875 C 17.5 7.044271 17.43815 7.190756 17.314453 7.314453 L 10.439453 14.189453 C 10.315755 14.313151 10.169271 14.375 10 14.375 C 9.830729 14.375 9.684244 14.313151 9.560547 14.189453 L 2.685547 7.314453 C 2.561849 7.190756 2.5 7.044271 2.5 6.875 Z" />
    </svg>
  </button>

  {#if paneOpen}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="scrim" onclick={() => (paneOpen = false)}></div>
  {/if}
  <div class="docs-pane" class:open={paneOpen} aria-hidden={!paneOpen} inert={!paneOpen}>
    <div class="pane-header">
      <span>Documentation</span>
<button type="button" class="pane-close" aria-label="Close navigation" onclick={() => (paneOpen = false)}>
        <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M3.4 2.3 10 8.9l6.6-6.6 1.1 1.1L11.1 10l6.6 6.6-1.1 1.1L10 11.1l-6.6 6.6-1.1-1.1L8.9 10 2.3 3.4Z" />
        </svg>
      </button>
    </div>
    <div class="pane-body">{@render navTree()}</div>
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="docs-content" onclick={onContentClick}>
    <article class="markdown">
      {@render children?.()}
    </article>

    {#if prevItem || nextItem}
      <nav class="pager" aria-label="Previous and next page">
        {#if prevItem}
          <a class="pager-link" href={prevItem.path}>
            <span class="pager-label">Previous</span>
            <span class="pager-title">{prevItem.title}</span>
          </a>
        {:else}<span></span>{/if}
        {#if nextItem}
          <a class="pager-link next" href={nextItem.path}>
            <span class="pager-label">Next</span>
            <span class="pager-title">{nextItem.title}</span>
          </a>
        {/if}
      </nav>
    {/if}
  </div>
</div>

<style>


  .docs-layout {
    background: var(--fds-solid-background-base);
    display: flex;
    min-height: calc(100vh - 70px);
  }

  .docs-sidebar {
    width: 320px;
    flex-shrink: 0;
    padding: 8px;
    background: var(--fds-solid-background-secondary);
    border-right: 1px solid var(--fds-divider-stroke-default);
    position: sticky;
    top: 70px;
    height: calc(100vh - 70px);
    overflow-y: auto;
  }

  .nav-divider {
    height: 1px;
    margin: 12px 16px 4px;
    background: var(--fds-divider-stroke-default);
  }

  .nav-categories {
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .category {
    display: flex;
    flex-direction: column;
    padding-left: 32px;
  }

  .category-button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 40px;
    padding: 8px 12px;
    margin: 2px 4px 2px -28px;
    background: none;
    border: none;
    border-radius: var(--fds-control-corner-radius);
    cursor: pointer;
    font-family: inherit;
    font-size: inherit;
    color: inherit;
    text-align: left;
  }

  @media (hover: hover) {
    .category-button:hover { background: var(--fds-subtle-fill-secondary); }
  }
  .category-button:active { background: var(--fds-subtle-fill-tertiary); }
  .category-button:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--fds-focus-stroke-outer);
  }

  .category-title { font-weight: 500; }

  .chevron-wrap {
    display: flex;
    transition: transform 0.3s cubic-bezier(0.1, 0.9, 0.2, 1);
  }
  .chevron-wrap.expanded { transform: rotate(180deg); }

  .category-items {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .docs-topbar,
  .docs-pane,
  .scrim { display: none; }

  .docs-content {
    flex: 1;
    min-width: 0;
    max-width: 1000px;
    padding: 48px 64px;
    margin: 0 auto;
    box-sizing: border-box;
    font-size: 16px;
  }

  :global(.docs-content img), img {
  max-width: 100%;       /* make inline images responsive */
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  border: 1px solid var(--fds-card-stroke-default);
  margin: 16px 0;
  display: block;
  margin-left: auto;
  margin-right: auto;
  }

  .pager {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 64px;
  }

  .pager-link {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 16px;
    min-height: 56px;
    border: 1px solid var(--fds-card-stroke-default);
    border-radius: var(--fds-control-corner-radius);
    background: var(--fds-card-background-default);
    color: var(--fds-text-primary);
    text-decoration: none;
    transition: background 83ms linear;
  }
  .pager-link.next { grid-column: 2; text-align: right; }
  @media (hover: hover) {
    .pager-link:hover { background: var(--fds-card-background-secondary); }
  }
  .pager-link:active { background: var(--fds-card-background-tertiary); color: var(--fds-text-secondary); }
  .pager-link:focus-visible { outline: 2px solid var(--fds-focus-stroke-outer); outline-offset: 2px; }
  .pager-label { font-size: 12px; color: var(--fds-text-secondary); }
  .pager-title { font-weight: 600; }

  @media (max-width: 768px) {
    .docs-layout { flex-direction: column; }

    .docs-sidebar { display: none; }

    .docs-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      min-height: 56px;
      position: sticky;
      top: 70px;
      z-index: 5;
      padding: 8px 20px;
      border: none;
      border-bottom: 1px solid var(--fds-divider-stroke-default);
      background: var(--fds-solid-background-secondary);
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: background 83ms linear;
    }
    @media (hover: hover) {
      .docs-topbar:hover { background: var(--fds-subtle-fill-secondary); }
    }
    .docs-topbar:active { background: var(--fds-subtle-fill-tertiary); }
    .docs-topbar:focus-visible { outline: 2px solid var(--fds-focus-stroke-outer); outline-offset: -2px; }

    .crumbs {
      display: flex;
      flex-direction: column;
      min-width: 0;
      line-height: 1.25;
    }
    .crumb-trail,
    .crumb-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .crumb-trail { font-size: 12px; color: var(--fds-text-secondary); }
    .crumb-title { font-weight: 600; }

    .scrim {
      display: block;
      position: fixed;
      inset: 70px 0 0 0;
      z-index: 20;
      background: var(--fds-smoke-background-default);
    }

    .docs-pane {
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 70px;
      bottom: 0;
      left: 0;
      z-index: 21;
      width: min(320px, 86vw);
      background: var(--fds-solid-background-secondary);
      border-right: 1px solid var(--fds-surface-stroke-flyout);
      border-radius: 0 var(--fds-overlay-corner-radius) var(--fds-overlay-corner-radius) 0;
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.26);
      transform: translateX(-100%);
      visibility: hidden;
      transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1), visibility 0s 250ms;
    }
    .docs-pane.open {
      transform: none;
      visibility: visible;
      transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1);
    }

    .pane-close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 0;
      border: none;
      border-radius: var(--fds-control-corner-radius);
      background: transparent;
      color: var(--fds-text-primary);
      cursor: pointer;
      transition: background 83ms linear;
    }
    @media (hover: hover) {
      .pane-close:hover { background: var(--fds-subtle-fill-secondary); }
    }
    .pane-close:active { background: var(--fds-subtle-fill-tertiary); }
    .pane-close:focus-visible { outline: 2px solid var(--fds-focus-stroke-outer); }

    .pane-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 12px 8px 20px;
      font-weight: 600;
    }
    .pane-body {
      flex: 1;
      overflow-y: auto;
      padding: 0 8px 16px;
      overscroll-behavior: contain;
    }

    .docs-content { width: 100%; margin: 0; padding: 24px 20px 48px; }
    .pager { grid-template-columns: 1fr; }
    .pager-link.next { grid-column: 1; }
  }

  @media (hover: none) {
    :global(.docs-layout .list-item:hover:not(.selected):not(:active)) { background-color: transparent; }
  }

  @media (prefers-reduced-motion: reduce) {
    .docs-pane, .docs-pane.open, .chevron-wrap { transition: none; }
  }
</style>
