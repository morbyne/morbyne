import { defineConfig } from '@playwright/test';
import { browserEngine } from './scripts/browser-engine.ts';
import { previewHost, previewPort, previewReady } from './scripts/preview.ts';
import { pageTestDir, pageTestMatch } from './scripts/test-files.ts';

const engine = browserEngine();

export default defineConfig({
	testDir: pageTestDir,
	testMatch: pageTestMatch,
	use: { baseURL: `http://${previewHost}:${previewPort}` },
	webServer: {
		command: 'pnpm build && pnpm serve:build',
		wait: { stdout: new RegExp(`^${previewReady}$`, 'm') },
		reuseExistingServer: false
	},
	projects: [{ name: engine, use: { browserName: engine } }]
});
