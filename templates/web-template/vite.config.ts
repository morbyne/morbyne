import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { compiler } from './scripts/svelte-compiler.ts';

export default defineConfig({
	plugins: [sveltekit({ adapter: adapter(), ...compiler })]
});
