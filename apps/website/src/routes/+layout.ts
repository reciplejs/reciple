import { defineBaseMetaTags } from 'svelte-meta-tags';

export async function load({ url }) {
	return {
		...defineBaseMetaTags({
            title: 'reciple',
            description: 'A Discord.js framework that doesn\'t get in your way.',
            canonical: new URL(url.pathname, url.origin).href,
			openGraph: {
                title: 'reciple',
                description: 'A Discord.js framework that doesn\'t get in your way.',
				type: 'website',
                siteName: 'reciple',
				url: new URL(url.pathname, url.origin).href
			},
			twitter: {
                title: 'reciple',
                description: 'A Discord.js framework that doesn\'t get in your way.',
                cardType: 'summary'
            }
		})
	};
}
