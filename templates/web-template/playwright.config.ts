import { defineConfig } from '@playwright/test';
import { browserEngine } from './scripts/browser-engine.ts';
import { pageTestDir, pageTestMatch } from './scripts/test-files.ts';

const engine = browserEngine();
const url = 'http://127.0.0.1:4173';

export default defineConfig({
	testDir: pageTestDir,
	testMatch: pageTestMatch,
	use: { baseURL: url },
	webServer: {
		command: 'pnpm build && pnpm serve:build',
		url,
		reuseExistingServer: false
	},
	projects: [{ name: engine, use: { browserName: engine } }]
});
