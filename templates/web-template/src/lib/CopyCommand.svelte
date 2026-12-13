<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		command: string;
	}

	let { command }: Props = $props();
	let ready = $state(false);
	let message = $state('');

	onMount(() => {
		ready = true;
	});

	async function copy() {
		try {
			await navigator.clipboard.writeText(command);
		} catch {
			message = 'Could not copy. Select the command to copy it by hand.';
			return;
		}
		message = 'Copied dev command.';
	}
</script>

<code>{command}</code>
<button class="copy-command" type="button" disabled={!ready} onclick={() => void copy()}>
	Copy dev command
</button>
<p role="status">{message}</p>

<style>
	@layer app {
		button {
			border: 1px solid #777;
			padding: 0.5rem 0.75rem;
		}
	}
</style>
