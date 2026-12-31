<script lang="ts">
    import { Comment, ReflectionKind } from 'typedoc/browser';
    import { reflectionKindIcons } from '#lib/helpers/constants.js';
    import type { Component } from 'svelte';
    import { Button } from '#lib/components/ui/button/index.js';
    import { ExternalLinkIcon } from '@lucide/svelte';
    import Markdown from '#lib/components/shared/Markdown.svelte';

    let { data } = $props();

    let documentation = $derived(data.documentation);
    let reflection = $derived(data.reflection);
    let Icon = $derived(reflectionKindIcons[reflection.kind as keyof typeof reflectionKindIcons]) as Component|undefined;
</script>

<section>
    <div class="grid mb-4">
        <span class:ml-8={Icon} class="text-sm font-medium text-primary leading-tight">
            {ReflectionKind.singularString(reflection.kind)}
        </span>
        <div class="flex gap-2 items-center overflow-hidden">
            {#if Icon}
                <Icon class="shrink-0"/>
            {/if}
            <h1 class="text-2xl font-bold truncate leading-tight">
                {reflection.getFriendlyFullName()}
            </h1>
            <Button
                size="sm"
                variant="secondary"
                class="shrink-0 rounded-full px-3! py-1 gap-1 h-fit text-xs"
                href={reflection.sources?.[0]?.url}
                target="_blank"
            >
                <span>source</span>
                <ExternalLinkIcon class="size-3!"/>
            </Button>
        </div>
        <p class="text-sm text-muted-foreground">
            {reflection.toString()}
        </p>
        <p class="text-sm text-muted-foreground">
            <Markdown source={Comment.combineDisplayParts(reflection.comment?.summary)}/>
        </p>
    </div>
</section>
