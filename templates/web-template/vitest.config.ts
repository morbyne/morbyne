import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { browserEngine } from './scripts/browser-engine.ts';
import { compiler } from './scripts/svelte-compiler.ts';
import { componentTests, nodeTests } from './scripts/test-files.ts';

export default defineConfig({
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
				extends: false,
				plugins: [svelte(compiler)],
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
