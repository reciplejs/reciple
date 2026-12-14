<script lang="ts">
	import { page } from '$app/state';
	import { MetaTags, deepMerge } from 'svelte-meta-tags';
</script>

<MetaTags {...deepMerge(page.data.baseMetaTags, page.data.pageMetaTags)} />
