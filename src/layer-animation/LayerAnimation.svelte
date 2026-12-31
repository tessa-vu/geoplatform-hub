<script lang="ts">
  import { Spring } from 'svelte/motion';
  import { MediaQuery } from 'svelte/reactivity';
  import { layers } from './layers.ts';
  import { paintLayer } from './textures.ts';

  const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');
  const tilt = (55 * Math.PI) / 180;
  const mid = (layers.length - 1) / 2;
  const items = layers.map((layer, index) => ({
    layer,
    index,
    rise: new Spring(0, { stiffness: 0.08, damping: 0.6 }),
    lift: new Spring(0, { stiffness: 0.12, damping: 0.7 }),
  }));
  const anchor = new Spring({ x: 0, y: 0 }, { stiffness: 0.12, damping: 0.8 });

  let stage = $state<HTMLDivElement>();
  let width = $state(0);
  let hovered = $state<number | null>(null);
  let selected = $state<number | null>(null);

  const wide = $derived(width >= 640);
  const viewW = $derived(wide ? Math.round(width * 0.55) : width);
  const side = $derived(Math.round(Math.min(340, viewW / 1.6)));
  const height = $derived(Math.round(side * 1.95));
  const depth = $derived(side * 7);
  const gap = $derived(side * 0.26);
  const active = $derived(hovered ?? selected);
  const activeLayer = $derived(active === null ? undefined : layers[active]);

  // Distance from middle of stack, toward viewer
  const heightOf = (item: (typeof items)[number]) =>
    item.rise.current * (item.index - mid) * gap + item.lift.current * side * 0.1 + item.index * 0.5;

  // Diamond's right vertex after rotateX/rotateZ and perspective; it sits on layer's horizontal midline
  const anchorTarget = $derived.by(() => {
    const item = active === null ? undefined : items[active];
    if (!item) return undefined;
    const z = heightOf(item);
    const scale = depth / (depth - z * Math.cos(tilt));
    return { x: viewW / 2 + (side / Math.SQRT2) * scale, y: height / 2 - z * Math.sin(tilt) * scale };
  });
  const cardY = $derived(Math.min(Math.max(anchor.current.y, 96), height - 96));

  let timers: ReturnType<typeof setTimeout>[] = [];
  let wasShown = false;

  function explode() {
    timers = items.map((item) =>
      setTimeout(() => item.rise.set(1, { instant: reduced.current }), reduced.current ? 0 : item.index * 90),
    );
  }

  $effect(() => {
    if (!stage) return;
    if (reduced.current) {
      explode();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        explode();
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  });

  $effect(() => () => {
    for (const timer of timers) clearTimeout(timer);
  });

  $effect(() => {
    for (const item of items) item.lift.set(active === item.index ? 1 : 0, { instant: reduced.current });
  });

  $effect(() => {
    if (!anchorTarget) {
      wasShown = false;
      return;
    }
    anchor.set(anchorTarget, { instant: reduced.current || !wasShown });
    wasShown = true;
  });

  const toggleSelected = (index: number) => (selected = selected === index ? null : index);
</script>

<figure class={['hero', { wide }]} aria-label="Remote sensing layer stack">
  <div class="stage" bind:this={stage} bind:clientWidth={width} style:min-block-size={wide ? `${height}px` : null}>
    {#if width > 0}
      <div class="viewport" style:inline-size="{viewW}px" style:block-size="{height}px" style:perspective="{depth}px">
        <div
          class="scene"
          style:inline-size="{side}px"
          style:block-size="{side}px"
          style:inset-inline-start="{(viewW - side) / 2}px"
          style:inset-block-start="{(height - side) / 2}px"
        >
          {#each items as item (item.layer.id)}
            <button
              type="button"
              class={['layer', { chosen: active === item.index }]}
              aria-label={item.layer.name}
              aria-pressed={selected === item.index}
              style:transform="translateZ({heightOf(item)}px)"
              style:opacity={item.layer.composite + (1 - item.layer.composite) * item.rise.current}
              onpointerenter={() => (hovered = item.index)}
              onpointerleave={() => (hovered = null)}
              onfocus={() => (hovered = item.index)}
              onblur={() => (hovered = null)}
              onclick={() => toggleSelected(item.index)}
            >
              <canvas
                class={{ dim: active !== null && active !== item.index, soft: item.layer.id !== 'landcover' }}
                {@attach (el) => paintLayer(el, item.layer.id)}
              ></canvas>
            </button>
          {/each}
        </div>
      </div>

      <div
        class={['card', { shown: activeLayer }]}
        aria-live="polite"
        style:left={wide ? `${viewW}px` : null}
        style:top={wide ? `${cardY}px` : null}
        style:inline-size={wide ? `${width - viewW}px` : null}
      >
        {#if activeLayer}
          <h2>{activeLayer.name}</h2>
          <p>{activeLayer.summary}</p>
          <dl>
            <dt>Bands</dt>
            <dd>{activeLayer.bands}</dd>
            <dt>Resolution</dt>
            <dd>{activeLayer.resolution}</dd>
          </dl>
        {/if}
      </div>
    {/if}
  </div>
</figure>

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

  .hero {
    margin: 0;
  }

  .stage {
    position: relative;
    inline-size: 100%;
  }

  .viewport {
    position: relative;
  }

  .scene {
    position: absolute;
    transform-style: preserve-3d;
    transform: rotateX(55deg) rotateZ(-45deg);
  }

  .layer {
    position: absolute;
    inset: 0;
    padding: 0;
    border: 1px solid color-mix(in oklab, var(--color-ink) 45%, transparent);
    background: none;
    cursor: pointer;
  }

  .chosen {
    outline: 2px solid var(--color-primary);
  }

  canvas {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  .soft {
    image-rendering: auto;
  }

  canvas:not(.soft) {
    image-rendering: pixelated;
  }

  .dim {
    opacity: 0.3;
  }

  .card {
    margin-block-start: var(--space-2);
    min-block-size: 10rem;
    padding: var(--space-2);
    border: 2px solid var(--color-base-light);
    background: var(--color-white);
    opacity: 0;
  }

  .wide .card {
    position: absolute;
    min-block-size: 0;
    margin-block-start: 0;
    transform: translateY(-50%);
  }

  .card.shown {
    opacity: 1;
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-primary-darker);
  }

  .card p {
    margin: var(--space-05) 0 var(--space-1);
    font-size: var(--font-size-xs);
  }

  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--space-05) var(--space-2);
    margin: 0;
    font-size: var(--font-size-xs);
  }

  dt {
    color: var(--color-base-dark);
  }

  dd {
    margin: 0;
  }

  .layer:focus-visible {
    outline: var(--focus-width) solid var(--color-focus);
  }

  @media (prefers-reduced-motion: no-preference) {
    .dim,
    .card {
      transition:
        opacity 250ms ease-out,
        transform 300ms ease-out;
    }
  }
</style>
