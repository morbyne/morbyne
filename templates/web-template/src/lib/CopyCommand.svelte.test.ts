import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CopyCommand from './CopyCommand.svelte';

afterEach(() => {
	vi.restoreAllMocks();
});

it('waits for the clipboard before reporting success', async () => {
	const pending = Promise.withResolvers<undefined>();
	const write = vi.spyOn(navigator.clipboard, 'writeText').mockReturnValue(pending.promise);
	const screen = await render(CopyCommand, { command: 'pnpm build' });
	await screen.getByRole('button', { name: 'Copy dev command' }).click();
	const status = screen.getByRole('status');
	expect(write).toHaveBeenCalledWith('pnpm build');
	await expect.element(status).toHaveTextContent('');
	pending.resolve(undefined);
	await expect.element(status).toHaveTextContent('Copied dev command.');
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

it('lets the caller cancel the copy', async () => {
	const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
	const screen = await render(CopyCommand, {
		command: 'pnpm dev',
		onclick: (event: MouseEvent) => event.preventDefault()
	});
	await screen.getByRole('button', { name: 'Copy dev command' }).click();
	expect(write).not.toHaveBeenCalled();
});
