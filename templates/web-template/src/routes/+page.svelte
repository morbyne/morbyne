<script lang="ts">
	import CopyCommand from '#lib/CopyCommand.svelte';
</script>

<svelte:head>
	<title>Web template</title>
</svelte:head>

<main>
	<h1>Web template</h1>
	<p>Start the dev server from the project directory.</p>
	<CopyCommand command="pnpm dev" />
</main>
