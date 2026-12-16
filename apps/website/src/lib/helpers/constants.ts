import { elements } from '@mdsvex/plugin-elements';
import { TypedocManager } from '../classes/TypedocManager.svelte';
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
import type { MdsvexOptions } from 'mdsvex';
import { cn } from 'cn';
import { ReflectionKind } from 'typedoc/browser';
import { BlocksIcon, BoxIcon, ContainerIcon, ScrollTextIcon, SquareFunctionIcon, VariableIcon, WorkflowIcon } from '@lucide/svelte';

export const docs = new TypedocManager({
    repository: {
        owner: 'reciplejs',
        name: 'docs',
        branch: 'typedoc'
    }
});

export const markdownOptions: MdsvexOptions = {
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
};

export const proseClasses: string = cn([
    "prose prose-neutral prose-sm @3xl:prose-base dark:prose-invert max-w-none",
    "prose-code:after:content-none prose-code:before:content-none prose-code:bg-foreground/15 prose-code:py-0.5 prose-code:px-1 prose-code:rounded-md",
    "prose-pre:prose-code:rounded-none prose-pre:prose-code:p-0 prose-pre:prose-code:bg-transparent prose-pre:leading-tight",
    "prose-blockquote:prose-p:before:content-none prose-blockquote:prose-p:after:content-none",
    "prose-a:text-primary dark:prose-a:text-blue-400 prose-a:no-underline"
]);

export const reflectionKindIcons = {
    [ReflectionKind.Class]: BoxIcon,
    [ReflectionKind.Interface]: BlocksIcon,
    [ReflectionKind.Function]: SquareFunctionIcon,
    [ReflectionKind.Variable]: VariableIcon,
    [ReflectionKind.TypeAlias]: WorkflowIcon,
    [ReflectionKind.Enum]: ScrollTextIcon,
    [ReflectionKind.Namespace]: ContainerIcon
};
