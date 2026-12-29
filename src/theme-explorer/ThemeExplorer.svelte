<script lang="ts">
  import type { Theme } from '../shared/theme';

  interface Props {
    themes: Theme[];
  }

  let { themes }: Props = $props();

  const agencies = $derived(themes.some((theme) => theme.leadAgency));
  const svgBase = `${import.meta.env.BASE_URL}svg/`;
</script>

{#snippet detail(theme: Theme)}
  {#if theme.summary}
    <span class="detail" id="detail-{theme.slug}"><strong>{theme.name}</strong> {theme.summary}</span>
  {/if}
{/snippet}

<div class="explorer">
  <h1 class="visually-hidden">NGDA Themes</h1>

  <nav aria-label="NGDA Themes">
    <ul class="grid">
      {#each themes as theme, i (theme.slug)}
        <li style="--i: {i}">
          {#if theme.status === 'live'}
            <a
              class="tile live"
              href={theme.url}
              target="_top"
              aria-label="Open the {theme.name} initiative"
              aria-describedby={theme.summary ? `detail-${theme.slug}` : undefined}
            >
              <span class="motif" style="--motif: url({svgBase}{theme.slug}.svg)" aria-hidden="true"></span>
              <span class="name">{theme.name}</span>
              <span class="arrow" aria-hidden="true">&#8599;</span>
              {@render detail(theme)}
            </a>
          {:else}
            <div class="tile soon">
              <span class="motif" style="--motif: url({svgBase}{theme.slug}.svg)" aria-hidden="true"></span>
              <span class="name">{theme.name}<span class="visually-hidden">, Coming Soon</span></span>
              {@render detail(theme)}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  </nav>

  <!-- tables ignore overflow and width, so the wrapper does the hiding -->
  <div class="visually-hidden">
    <table>
      <caption>NGDA Themes, text alternative to the theme explorer</caption>
      <thead>
        <tr>
          <th scope="col">Theme</th>
          <th scope="col">Status</th>
          {#if agencies}<th scope="col">Lead Covered Agency</th>{/if}
          <th scope="col">Link</th>
        </tr>
      </thead>
      <tbody>
        {#each themes as theme (theme.slug)}
          <tr>
            <th scope="row">{theme.name}</th>
            <td>{theme.status === 'live' ? 'Live' : 'Coming Soon'}</td>
            {#if agencies}<td>
                {#if theme.leadAgency}{theme.leadAgency}{/if}
              </td>{/if}
            <td>
              <!-- the visible tiles carry keyboard focus; these links serve screen reader browse mode -->
              {#if theme.status === 'live'}
                <a href={theme.url} target="_top" tabindex="-1">Open the {theme.name} initiative</a>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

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

  .explorer {
    --soon-bg: color-mix(in oklab, var(--color-base-lightest) 60%, var(--color-white));
    --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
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

  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-1);
  }

  .grid > li {
    display: flex;
  }

  .tile {
    position: relative;
    display: flex;
    align-items: end;
    inline-size: 100%;
    min-block-size: 6.5rem;
    padding: var(--space-105);
    border: 1px solid transparent;
    font-size: var(--font-size-xs);
    overflow: hidden;
    overflow-wrap: break-word;
    hyphens: auto;
    isolation: isolate;
  }

  .name {
    font-weight: var(--font-weight-semibold);
    line-height: var(--line-height-2);
  }

  .arrow {
    display: none;
    position: absolute;
    inset-block-end: var(--space-105);
    inset-inline-end: var(--space-105);
    font-size: var(--font-size-md);
    line-height: var(--line-height-1);
  }

  /* svg is only an alpha mask so tile's text color fills it */
  .motif {
    position: absolute;
    z-index: -1;
    inset-block-end: -1.25rem;
    inset-inline-end: -1.25rem;
    inline-size: 7.5rem;
    block-size: 7.5rem;
    background-color: currentColor;
    mask: var(--motif) center / contain no-repeat;
    opacity: 0.22;
    transform-origin: right bottom;
    pointer-events: none;
  }

  .detail {
    position: absolute;
    inset: 0;
    padding: var(--space-105);
    font-size: var(--font-size-3xs);
    line-height: var(--line-height-3);
    color: var(--color-white);
    background: var(--color-primary-darker);
    opacity: 0;
  }

  .detail strong {
    display: block;
    margin-block-end: var(--space-05);
  }

  .tile:hover .detail,
  .tile:focus-visible .detail {
    opacity: 1;
  }

  /* Live is blue tile with theme's line art */
  .live {
    color: var(--color-white);
    text-decoration: none;
    background-color: var(--color-primary);
    background-image: linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
  }

  .live:hover {
    background-color: var(--color-primary-darker);
    background-image: linear-gradient(160deg, var(--color-primary-dark) 0%, var(--color-primary-darker) 100%);
  }

  .live:hover .motif,
  .live:focus-visible .motif {
    opacity: 0.34;
  }

  .live:hover .name {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  .live:focus-visible {
    outline: var(--focus-width) solid var(--color-focus);
    outline-offset: var(--focus-offset);
  }

  /* Coming soon is muted */
  .soon {
    color: var(--color-base-dark);
    background-color: var(--soon-bg);
    border: 1px solid var(--color-base-light);
  }

  .soon .motif {
    color: var(--color-base);
    opacity: 0.28;
  }

  .soon .name {
    color: var(--color-base-darker);
  }

  /* Motion */
  @media (prefers-reduced-motion: no-preference) {
    .grid > li {
      animation: rise 420ms var(--ease-out) both;
      animation-delay: calc(var(--i) * 28ms);
    }

    .live {
      transition: background-color 160ms ease-out;
    }

    .motif {
      transition:
        transform 600ms var(--ease-out),
        opacity 160ms ease-out;
    }

    .live:hover .motif,
    .live:focus-visible .motif {
      transform: scale(1.08);
    }

    .detail {
      transition: opacity 160ms ease-out;
    }

    .arrow {
      transition: transform 240ms var(--ease-out);
    }

    .live:hover .arrow,
    .live:focus-visible .arrow {
      transform: translate(3px, -3px);
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(0.5rem);
    }
  }

  /* ---------- Breakpoints (unchanged from skeleton) ---------- */
  @media (min-width: 33em) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .live .name {
      padding-inline-end: 1.5rem;
    }

    .arrow {
      display: block;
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
