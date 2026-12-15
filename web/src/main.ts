import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { installNexosHost } from './lib/pluginApi';

// Muss vor dem Laden jedes Plugin-Bundles stehen: window.nexos.pluginFetch (siehe lib/pluginApi.ts).
installNexosHost();

mount(App, { target: document.getElementById('app')! });
