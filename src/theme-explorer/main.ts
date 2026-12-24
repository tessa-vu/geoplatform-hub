import { mount } from 'svelte';
import '../shared/tokens.css';
import themes from '../data/themes.json';
import type { Theme } from '../shared/theme';
import ThemeExplorer from './ThemeExplorer.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('theme-explorer: index.html is missing <div id="app">');

mount(ThemeExplorer, { target, props: { themes: themes as Theme[] } });
