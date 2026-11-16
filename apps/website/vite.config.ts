import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { createHighlighter, type BundledLanguage, type BundledTheme } from 'shiki';
import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { escapeSvelte, mdsvex } from 'mdsvex';
import rehypeSlug from 'rehype-slug';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';

const themes: Record<string, BundledTheme> = {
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
            adapter: adapter(),
            preprocess: [
                vitePreprocess(),
                mdsvex({
                    extensions: ['.md', '.svx'],
                    rehypePlugins: [
                        rehypeSlug,
                        [
                            rehypeExternalLinks,
                            { rel: ['nofollow'], target: '_blank' }
                        ],
                        [
                            rehypeAutolinkHeadings,
                            { behavior: 'append' }
                        ]
                    ],
                    highlight: {
                        highlighter: (code, lang = 'text') => {
                            const html = escapeSvelte(highlighter.codeToHtml(
                                code,
                                {
                                    defaultColor: false,
                                    lang: (lang ?? 'text') as BundledLanguage,
                                    themes
                                }
                            ));
        
                            return `{@html \`${escapeSvelte(html)}\`}`;
                        }
                    }
                })
            ]
        })
    ]
});
