import { expect, test } from '@playwright/test';
import axe from 'axe-core';

declare global {
	interface Window {
		axe: Pick<typeof axe, 'run'>;
		clipboardWrites: string[];
	}
}

test('the production starter copies its command on the first keypress', async ({ page }) => {
	await page.addInitScript(() => {
		window.clipboardWrites = [];
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText(text: string) {
					window.clipboardWrites.push(text);
					return Promise.resolve();
				}
			}
		});
	});
	const response = await page.goto('/');
	expect(response?.ok()).toBe(true);
	expect(await response?.text()).toContain('pnpm dev');
	const copy = page.getByRole('button', { name: 'Copy dev command' });
	await expect(copy).toBeEnabled();
	await page.keyboard.press('Tab');
	await expect(copy).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('Copied dev command.');
	expect(await page.evaluate(() => window.clipboardWrites)).toEqual(['pnpm dev']);
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('the static page shows the command without an active copy button', async ({ page }) => {
		await page.goto('/');
		await expect(page.getByText('pnpm dev', { exact: true })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Copy dev command' })).toBeDisabled();
		expect((await page.request.get('/not-in-the-build')).status()).toBe(404);
	});
});

test('the manual-copy fallback has no automated accessibility violations', async ({
	page
}, testInfo) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: () => Promise.reject(new Error('clipboard unavailable')) }
		});
	});
	await page.goto('/');
	await page.getByRole('button', { name: 'Copy dev command' }).click();
	await expect(page.getByRole('status')).toHaveText(
		'Could not copy. Select the command to copy it by hand.'
	);
	await page.addScriptTag({ content: axe.source });
	const { violations, incomplete } = await page.evaluate(() =>
		window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })
	);
	await testInfo.attach('axe-incomplete', {
		body: JSON.stringify(incomplete),
		contentType: 'application/json'
	});
	expect(
		violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))
	).toEqual([]);
});
