import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { browserEngine } from './scripts/browser-engine.ts';
import { componentTests, nodeTests } from './scripts/test-files.ts';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			onwarn(warning) {
				throw new Error(`${warning.filename ?? 'svelte'}: ${warning.code}: ${warning.message}`);
			}
		})
	],
	test: {
		passWithNoTests: false,
		projects: [
			{
				extends: false,
				test: {
					name: 'server',
					environment: 'node',
					include: nodeTests,
					exclude: componentTests,
					expect: { requireAssertions: true }
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					include: componentTests,
					expect: { requireAssertions: true },
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: browserEngine(), headless: true }]
					}
				}
			}
		]
	}
});
