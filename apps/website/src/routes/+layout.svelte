<script lang="ts">
	import '#lib/styles/layout.css';
	import Metatags from '#lib/components/shared/Metatags.svelte';
	import { ModeWatcher } from 'mode-watcher';

	let { children } = $props();
</script>

<ModeWatcher />
<Metatags />
{@render children?.()}
