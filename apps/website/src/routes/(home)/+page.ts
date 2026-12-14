import { definePageMetaTags } from 'svelte-meta-tags';

export async function load() {
	return {
		...definePageMetaTags({ description: 'Page description', title: 'Page title' })
	};
}
