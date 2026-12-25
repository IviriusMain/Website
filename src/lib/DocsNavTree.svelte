<script lang="ts">
  import * as Fluent from 'fluent-svelte';
  import { slide } from 'svelte/transition';
  import { docsNavigation, categoryContains, type DocCategory } from './docsNav';

  let { currentPath }: { currentPath: string } = $props();

  let toggled: Record<string, boolean> = $state({});

  const isOpen = (c: DocCategory) => toggled[c.id] ?? categoryContains(c, currentPath);
  const toggle = (c: DocCategory) => (toggled[c.id] = !isOpen(c));
</script>

{#snippet branch(category: DocCategory)}
  <button
    type="button"
    class="tree-row"
    aria-expanded={isOpen(category)}
    onclick={() => toggle(category)}
  >
    <span>{category.title}</span>
    <svg class="chevron" class:open={isOpen(category)} width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M2.5 6.875a.625.625 0 0 1 1.06-.44L10 12.86l6.44-6.43a.625.625 0 0 1 .88.88l-6.88 6.88a.625.625 0 0 1-.88 0L2.69 7.31a.625.625 0 0 1-.19-.435Z" />
    </svg>
  </button>

  {#if isOpen(category)}
    <div class="tree-children" transition:slide={{ duration: 200 }}>
      {#each category.subcategories as sub}
        {@render branch(sub)}
      {/each}
      {#each category.items as item}
        <Fluent.ListItem href={item.path} selected={currentPath === item.path}>{item.title}</Fluent.ListItem>
      {/each}
    </div>
  {/if}
{/snippet}

<div class="tree">
  {#each docsNavigation as category}
    {@render branch(category)}
  {/each}
</div>

<style>
  .tree,
  .tree-children {
    display: flex;
    flex-direction: column;
  }

  .tree-children {
    margin-inline-start: 16px;
  }

  .tree-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: calc(100% - 10px);
    block-size: 34px;
    margin: 3px 5px;
    padding: 0 12px;
    border: none;
    border-radius: var(--fds-control-corner-radius);
    background: transparent;
    color: var(--fds-text-primary);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  @media (hover: hover) {
    .tree-row:hover {
      background: var(--fds-subtle-fill-secondary);
    }
  }

  .tree-row:active {
    background: var(--fds-subtle-fill-tertiary);
    color: var(--fds-text-secondary);
  }

  .tree-row:focus-visible {
    outline: none;
    box-shadow: var(--fds-focus-stroke);
  }

  .chevron {
    color: var(--fds-text-secondary);
    transition: transform 250ms cubic-bezier(0.1, 0.9, 0.2, 1);
  }

  .chevron.open {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition: none;
    }
  }
</style>
