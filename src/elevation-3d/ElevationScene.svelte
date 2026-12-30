<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';

  const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');
  let scene: typeof import('./scene') | undefined = $state.raw();
  let failed = $state(false);
  let missing3dep = $state(false);
  let description: HTMLElement | undefined = $state();

  async function load() {
    try {
      scene = await import('./scene');
    } catch (err) {
      console.error('elevation-3d: the ArcGIS Maps SDK did not load', err);
      failed = true;
      return;
    }
    try {
      await scene.add3dep();
    } catch (err) {
      console.error('elevation-3d: the USGS 3DEP service failed 5 times; showing imagery on the terrain', err);
      missing3dep = true;
    }
  }

  $effect(() => {
    // Wait a frame so heading and description paint before SDK downloads
    const frame = requestAnimationFrame(load);
    return () => cancelAnimationFrame(frame);
  });

  function onReadyError(event: Event) {
    console.error('elevation-3d: the scene view did not start', event);
    failed = true;
  }
</script>

<figure class="elevation">
  <h1 class="heading">Elevation in 3D</h1>

  <div class="frame">
    {#if failed}
      <p class="status">The 3D scene could not load in this browser. The description below covers what it shows.</p>
    {:else if scene}
      <arcgis-scene
        map={scene.map}
        camera={scene.camera}
        animationsDisabled={reduced.current}
        aria={{ label: '3D Scene of Mount Rainier', describedByElements: description ? [description] : [] }}
        onarcgisViewReadyError={onReadyError}
      >
        <arcgis-zoom slot="top-left"></arcgis-zoom>
        <arcgis-navigation-toggle slot="top-left"></arcgis-navigation-toggle>
        <arcgis-compass slot="top-left"></arcgis-compass>
        <arcgis-home slot="top-left"></arcgis-home>
      </arcgis-scene>
    {:else}
      <p class="status">Loading the 3D scene.</p>
    {/if}
  </div>

  {#if missing3dep}
    <p class="note" role="status">
      The USGS 3DEP service is not responding right now, so the scene shows USGS imagery instead of the 3DEP colors.
    </p>
  {/if}

  <figcaption>
    <p bind:this={description}>
      Mount Rainier, Washington, seen from the southwest. The colors are the USGS 3D Elevation Program (3DEP) Bare Earth
      DEM service drawn as an elevation-tinted hillshade, draped over Esri's Terrain 3D elevation surface.
    </p>
    <p>
      Drag to pan, scroll to zoom, or use the buttons in the corner. With the scene focused, the arrow keys pan and the
      + and - keys zoom. The Home button returns to this view.
      <a href="https://www.usgs.gov/3d-elevation-program" target="_top">About 3DEP</a>
    </p>
  </figcaption>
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

  .elevation {
    margin: 0;
  }

  .heading {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
    line-height: var(--line-height-2);
  }

  .frame {
    display: grid;
    place-items: center;
    block-size: clamp(16rem, 65vh, 36rem);
    border: 1px solid var(--color-base-light);
    background: var(--color-base-lightest);
  }

  arcgis-scene {
    inline-size: 100%;
    block-size: 100%;
  }

  .status {
    max-inline-size: 40ch;
    margin: 0;
    padding: var(--space-2);
    font-size: var(--font-size-2xs);
    color: var(--color-base-darker);
    text-align: center;
  }

  .note {
    margin: var(--space-105) 0 0;
    padding: var(--space-1) var(--space-105);
    border-inline-start: 0.25rem solid var(--color-base-dark);
    background: var(--color-warning-lighter);
    font-size: var(--font-size-2xs);
  }

  figcaption {
    margin-block-start: var(--space-105);
    font-size: var(--font-size-xs);
  }

  figcaption p {
    margin: 0 0 var(--space-1);
  }

  a {
    color: var(--color-primary);
  }

  a:hover {
    color: var(--color-primary-darker);
  }

  a:focus-visible {
    outline: var(--focus-width) solid var(--color-focus);
    outline-offset: var(--focus-offset);
  }
</style>
