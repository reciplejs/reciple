import adapter from '@sveltejs/adapter-auto';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import { escapeSvelte, mdsvex } from 'mdsvex';
import { createHighlighter, type BundledLanguage } from 'shiki';
import rehypeSlug from 'rehype-slug';

/**
 * @type {Record<string, import('shiki').BundledTheme>}
 */
const themes = {
    light: 'github-light',
    dark: 'dark-plus'
};

const highlighter = await createHighlighter({
    themes: Object.values(themes),
    langAlias: {
        js: 'javascript',
        ts: 'typescript',
        md: 'markdown',
    },
    langs: [
        "javascript",
        "typescript",
        "svelte",
        "html",
        "markdown",
        "properties",
        "sh",
        "powershell",
        "diff",
        "json",
        "jsonc",
        "yaml",
        "css"
    ]
});

export default defineConfig({
    plugins: [
        tailwindcss(),
        sveltekit({
            // Consult https://svelte.dev/docs/kit/integrations
            // for more information about preprocessors
            preprocess: [
                vitePreprocess(),
                mdsvex({
                    extensions: ['.svx', '.md'],
                    rehypePlugins: [
                        rehypeSlug,
                        [rehypeExternalLinks, { rel: ['nofollow'], target: '_blank' }],
                        [rehypeAutolinkHeadings(), {
                            behavior: 'append'
                        }]
                    ],
                    highlight: {
                        highlighter: (code, lang = 'text') => {
                            const html = escapeSvelte(highlighter.codeToHtml(code, {
                                defaultColor: false,
                                lang: lang as BundledLanguage,
                                themes
                            }));

                            return `{@html \`${html}\`}`;
                        }
                    }
                })
            ],
            adapter: adapter(),
            extensions: ['.svelte', '.svx', '.md'],
            // TODO: Deprecated
            alias: {
                $lib: '/src/lib'
            }
        })
    ]
});
