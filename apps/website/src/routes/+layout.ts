import { defineBaseMetaTags } from 'svelte-meta-tags';

export async function load({ url }) {
	return {
		...defineBaseMetaTags({
			description: '...',
			openGraph: {
				description: '...',
				siteName: '...',
				title: '...',
				type: 'website',
				url: new URL(url.pathname, url.origin).href
			},
			title: '...',
			twitter: { cardType: 'summary', description: '...', title: '...' }
		})
	};
}
