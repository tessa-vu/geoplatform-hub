<script lang="ts">
  import type { Theme } from '../shared/theme';

  interface Props {
    themes: Theme[];
  }

  let { themes }: Props = $props();
  const live = $derived(themes.filter((theme) => theme.status === 'live').length);
</script>

<h1 class="visually-hidden">NGDA Themes</h1>

<ul class="legend" aria-label="Legend">
  <li><span class="swatch live"></span>Live: {live} Themes</li>
  <li><span class="swatch soon"></span>Coming Soon: {themes.length - live} Themes</li>
</ul>

<nav aria-label="NGDA Themes">
  <ul class="grid">
    {#each themes as theme (theme.slug)}
      {#if theme.status === 'live'}
        <li>
          <a class="tile live" href={theme.url} target="_top">
            <span class="name">{theme.name}</span>
            <span class="status">Live</span>
          </a>
        </li>
      {:else}
        <li class="tile soon">
          <span class="name">{theme.name}</span>
          <span class="status">Coming Soon</span>
        </li>
      {/if}
    {/each}
  </ul>
</nav>

<style>
  :global(*, *::before, *::after) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    padding: var(--space-105);
    font-family: var(--font-sans);
    line-height: var(--line-height-3);
    color: var(--color-ink);
    background: var(--color-white);
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin-block-end: var(--space-105);
    font-size: var(--font-size-2xs);
    color: var(--color-base-darker);
  }

  .legend li {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  .swatch {
    inline-size: 1rem;
    block-size: 1rem;
    border-radius: var(--radius-sm);
  }

  .swatch.live {
    background: var(--color-primary);
  }

  .swatch.soon {
    background: color-mix(in oklab, var(--color-base-lightest) 60%, var(--color-white));
    border: 1px solid var(--color-base-light);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-1);
  }

  .tile {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-1);
    block-size: 100%;
    min-block-size: 5rem;
    padding: var(--space-1);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    font-size: var(--font-size-xs);
    overflow-wrap: break-word;
    hyphens: auto;
  }

  .name {
    font-weight: var(--font-weight-semibold);
    line-height: var(--line-height-2);
  }

  .status {
    font-size: var(--font-size-3xs);
  }

  .live {
    color: var(--color-white);
    background: var(--color-primary);
    text-decoration: none;
  }

  .live:hover {
    background: var(--color-primary-dark);
  }

  .live:hover .name {
    text-decoration: underline;
  }

  .live:focus-visible {
    outline: var(--focus-width) solid var(--color-focus);
    outline-offset: var(--focus-offset);
  }

  .soon {
    color: var(--color-base-dark);
    background: color-mix(in oklab, var(--color-base-lightest) 60%, var(--color-white));
    border-color: var(--color-base-lighter);
  }

  @media (prefers-reduced-motion: no-preference) {
    .live {
      transition: background-color 120ms ease-out;
    }
  }

  @media (min-width: 33em) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .tile {
      padding: var(--space-105);
    }
  }

  @media (min-width: 60em) {
    .grid {
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: var(--space-2);
    }

    .tile {
      font-size: var(--font-size-sm);
    }
  }
</style>
