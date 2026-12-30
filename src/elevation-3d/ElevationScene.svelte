<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';

  const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');
  let scene: typeof import('./scene') | undefined = $state.raw();
  let failed = $state(false);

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
  <div class="frame">
    {#if failed}
      <p class="status">The 3D scene could not load in this browser. Try reloading the page.</p>
    {:else if scene}
      <arcgis-scene
        map={scene.map}
        camera={scene.camera}
        animationsDisabled={reduced.current}
        aria={{ label: '3D Scene of Mount Rainier' }}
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
</figure>

<style>
  :global(*, *::before, *::after) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    font-family: var(--font-sans);
    line-height: var(--line-height-3);
    color: var(--color-ink);
    background: var(--color-white);
  }

  .elevation {
    margin: 0;
  }

  .frame {
    display: grid;
    place-items: center;
    block-size: 100vh;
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
</style>
