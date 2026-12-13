import type { Options } from '@sveltejs/vite-plugin-svelte';

export const compiler = {
	compilerOptions: {
		runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
	},
	onwarn(warning) {
		throw new Error(`${warning.filename ?? 'svelte'}: ${warning.code}: ${warning.message}`);
	}
} satisfies Partial<Options>;
