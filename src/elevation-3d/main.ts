import { mount } from 'svelte';
import '../shared/tokens.css';
import ElevationScene from './ElevationScene.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('elevation-3d: index.html is missing <div id="app">');

mount(ElevationScene, { target });
