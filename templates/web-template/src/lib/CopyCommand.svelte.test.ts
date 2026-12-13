import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CopyCommand from './CopyCommand.svelte';

afterEach(() => {
	vi.restoreAllMocks();
});

it('copies the displayed command and reports success', async () => {
	const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
	const screen = await render(CopyCommand, { command: 'pnpm dev' });
	await screen.getByRole('button', { name: 'Copy dev command' }).click();
	await expect.element(screen.getByRole('status')).toHaveTextContent('Copied dev command.');
	expect(write).toHaveBeenCalledWith('pnpm dev');
});

it('leaves the command available when copying fails', async () => {
	vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('clipboard unavailable'));
	const screen = await render(CopyCommand, { command: 'pnpm dev' });
	await screen.getByRole('button', { name: 'Copy dev command' }).click();
	await expect
		.element(screen.getByRole('status'))
		.toHaveTextContent('Could not copy. Select the command to copy it by hand.');
	await expect.element(screen.getByText('pnpm dev')).toBeVisible();
});
