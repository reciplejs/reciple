import type { ComponentProps } from 'svelte';
import { elements } from '@mdsvex/plugin-elements';
import { steps } from '@mdsvex/plugin-steps';
import { tabs } from '@mdsvex/plugin-tabs';
import { code_blocks } from '@mdsvex/plugin-code-blocks';
import { embeds } from '@mdsvex/plugin-embeds';
import { figures } from '@mdsvex/plugin-figures';
import { anchors } from '@mdsvex/plugin-anchors';
import { toc } from '@mdsvex/plugin-toc';
import { external_links } from '@mdsvex/plugin-external-links';
import { references } from '@mdsvex/plugin-references';
import { page_data } from '@mdsvex/plugin-page-data';
import { create_highlight, load_default_languages } from 'mdsvex/highlight';
// @ts-expect-error
import type Markdown from 'mdsvex/Markdown.svelte';

export const markdownOptions: ComponentProps<typeof Markdown> = {
    heading_ids: true,
    unwrap_images: true,
    plugins: [
        elements(),
        steps(),
        tabs(),
        code_blocks(),
        embeds(),
        figures(),
        anchors(),
        toc(),
        external_links(),
        references(),
        page_data()
    ],
    highlight: create_highlight({
        on_unknown_language: 'plain',
        languages: await load_default_languages()
    })
};
