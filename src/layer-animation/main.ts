import { mount } from 'svelte';
import '../shared/tokens.css';
import LayerAnimation from './LayerAnimation.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('layer-animation: index.html is missing <div id="app">');

mount(LayerAnimation, { target });
