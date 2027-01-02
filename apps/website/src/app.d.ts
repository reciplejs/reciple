import type { MetaTagsProps } from 'svelte-meta-tags';

// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface PageData {
            baseMetaTags?: MetaTagsProps;
            pageMetaTags?: MetaTagsProps
        }

		// interface Error {}
		// interface Locals {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
