<script lang="ts">
  import * as Fluent from "fluent-svelte";
  import { afterNavigate } from "$app/navigation";
  import { page } from '$app/state';
  import { flattenDocs, docsOverview } from '$lib/docsNav';
  import DocsNavTree from '$lib/DocsNavTree.svelte';
  import './markdown.css';

  let { children } = $props();

  const allItems = flattenDocs();

  let currentPath = $derived(page.url.pathname.replace(/\/$/, '') || '/');
  let currentIndex = $derived(allItems.findIndex(i => i.path === currentPath));
  let currentPageMeta = $derived(currentIndex >= 0 ? allItems[currentIndex] : null);
  let prevItem = $derived(currentIndex > 0 ? allItems[currentIndex - 1] : null);
  let nextItem = $derived(currentIndex >= 0 && currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null);

  afterNavigate(() => window.scrollTo({ top: 0 }));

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

<div class="docs-layout">
  <aside class="docs-sidebar">
    <Fluent.ListItem href={docsOverview.href} selected={currentPath === docsOverview.href}>{docsOverview.title}</Fluent.ListItem>
    <div class="nav-divider"></div>
    <nav aria-label="Documentation">
      <DocsNavTree {currentPath} />
    </nav>
  </aside>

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
    margin: 8px 5px;
    background: var(--fds-divider-stroke-default);
  }

  .docs-content {
    flex: 1;
    min-width: 0;
    max-width: 1000px;
    padding: 48px 64px;
    margin: 0 auto;
    box-sizing: border-box;
    font-size: 16px;
  }

  :global(.docs-content img) {
    max-width: 100%;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    border: 1px solid var(--fds-card-stroke-default);
    margin: 16px auto;
    display: block;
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

    .docs-content { width: 100%; margin: 0; padding: 24px 20px 48px; }
    .pager { grid-template-columns: 1fr; }
    .pager-link.next { grid-column: 1; }
  }
</style>
