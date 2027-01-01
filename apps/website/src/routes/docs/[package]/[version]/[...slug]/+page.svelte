<script lang="ts">
    import { Comment, ReflectionKind, type DeclarationReflection } from 'typedoc/browser';
    import { reflectionKindIcons } from '#lib/helpers/constants.js';
    import type { Component } from 'svelte';
    import { Button } from '#lib/components/ui/button/index.js';
    import { ExternalLinkIcon } from '@lucide/svelte';
    import Markdown from '#lib/components/shared/Markdown.svelte';
    import ApiSignature from '#lib/components/shared/ApiSignature.svelte';
    import { Card, CardContent } from '#lib/components/ui/card/index.js';
    import { Documentation } from '#lib/classes/Documentation.js';
    import TypeExpression from '#lib/components/shared/TypeExpression.svelte';
    import { resolve } from '$app/paths';

    let { data } = $props();

    let documentation = $derived(data.documentation);
    let reflection = $derived(data.reflection);
    let Icon = $derived(reflectionKindIcons[reflection.kind as keyof typeof reflectionKindIcons]) as Component|undefined;
    let summary = $derived(Comment.combineDisplayParts(reflection.comment?.summary));
    let signatures = $derived(reflection.getAllSignatures());
    let memberGroups = $derived.by(() => {
        const groups = new Map<number, DeclarationReflection[]>();

        for (const member of reflection.children ?? []) {
            const group = groups.get(member.kind) ?? [];
            group.push(member);
            groups.set(member.kind, group);
        }

        return [...groups.entries()];
    });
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
            {#if reflection.sources?.[0]?.url}
                <Button
                    size="sm"
                    variant="secondary"
                    class="shrink-0 rounded-full px-3! py-1 gap-1 h-fit text-xs"
                    href={reflection.sources[0].url}
                    target="_blank"
                >
                    <span>source</span>
                    <ExternalLinkIcon class="size-3!"/>
                </Button>
            {/if}
        </div>
        {#if summary}
            <Markdown source={summary}/>
        {/if}
    </div>

    <div class="grid gap-6">
        <Card>
            <CardContent class="grid gap-4">
                <pre class="overflow-x-auto rounded-md border bg-foreground/5 p-3 text-sm"><code>{reflection.toString()}</code></pre>

                {#if reflection.type}
                    <div class="grid gap-2">
                        <h2 class="text-sm font-semibold">Type</h2>
                        <pre class="overflow-x-auto rounded-md border bg-foreground/5 p-3 text-sm"><code><TypeExpression type={reflection.type} {documentation}/></code></pre>
                    </div>
                {/if}

                {#if reflection.defaultValue}
                    <p class="text-sm">
                        <span class="font-semibold">Default:</span>
                        <code>{reflection.defaultValue}</code>
                    </p>
                {/if}

                {#if reflection.typeParameters?.length}
                    <div class="grid gap-2">
                        <h2 class="text-sm font-semibold">Type Parameters</h2>
                        <ul class="grid gap-2">
                            {#each reflection.typeParameters as parameter}
                                <li class="grid gap-1">
                                    <code class="text-sm">{parameter.name}</code>
                                    {#if parameter.comment?.summary}
                                        <Markdown source={Comment.combineDisplayParts(parameter.comment.summary)}/>
                                    {/if}
                                    {#if parameter.type || parameter.default}
                                        <p class="text-sm">
                                            {#if parameter.type}
                                                <span class="text-muted-foreground">Constraint: </span>
                                                <code><TypeExpression type={parameter.type} {documentation}/></code>
                                            {/if}
                                            {#if parameter.default}
                                                <span class="text-muted-foreground">Default: </span>
                                                <code><TypeExpression type={parameter.default} {documentation}/></code>
                                            {/if}
                                        </p>
                                    {/if}
                                </li>
                            {/each}
                        </ul>
                    </div>
                {/if}

                {#if reflection.extendedTypes?.length || reflection.implementedTypes?.length}
                    <div class="grid gap-2">
                        <h2 class="text-sm font-semibold">Relationships</h2>
                        {#if reflection.extendedTypes?.length}
                            <div class="text-sm">
                                <span class="font-semibold">Extends:</span>
                                {#each reflection.extendedTypes as type, index}
                                    <code><TypeExpression {type} {documentation}/></code>{#if index < reflection.extendedTypes.length - 1}, {/if}
                                {/each}
                            </div>
                        {/if}
                        {#if reflection.implementedTypes?.length}
                            <div class="text-sm">
                                <span class="font-semibold">Implements:</span>
                                {#each reflection.implementedTypes as type, index}
                                    <code><TypeExpression {type} {documentation}/></code>{#if index < reflection.implementedTypes.length - 1}, {/if}
                                {/each}
                            </div>
                        {/if}
                    </div>
                {/if}
            </CardContent>
        </Card>

        {#if signatures.length}
            <section class="grid gap-3">
                <h2 class="text-lg font-semibold">Signatures</h2>
                {#each signatures as signature}
                    <ApiSignature {signature} {documentation}/>
                {/each}
            </section>
        {/if}

        {#each memberGroups as [kind, members]}
            <section class="grid gap-3">
                <h2 class="text-lg font-semibold">{ReflectionKind.pluralString(kind)}</h2>
                {#each members as member}
                    <div class="grid gap-3 border-s border-border py-2 ps-4">
                        <div class="font-semibold">
                            <a
                                class="hover:text-primary"
                                href={resolve('/docs/[package]/[version]/[...slug]', {
                                    package: documentation.name,
                                    version: documentation.version,
                                    slug: Documentation.toPathname(member)
                                })}
                            >
                                {member.name}
                            </a>
                        </div>
                        <div class="grid gap-3">
                            {#if member.signatures?.length || member.getSignature || member.setSignature}
                                {#each member.getAllSignatures() as signature}
                                    <ApiSignature {signature} {documentation}/>
                                {/each}
                            {:else if member.type}
                                <pre class="overflow-x-auto rounded-md border bg-foreground/5 p-3 text-sm"><code>{member.toString()}</code></pre>
                                <p class="text-sm">
                                    <span class="font-semibold">Type:</span>
                                    <code><TypeExpression type={member.type} {documentation}/></code>
                                </p>
                            {:else}
                                <pre class="overflow-x-auto rounded-md border bg-foreground/5 p-3 text-sm"><code>{member.toString()}</code></pre>
                            {/if}
                            {#if member.defaultValue}
                                <p class="text-sm">
                                    <span class="font-semibold">Default:</span>
                                    <code>{member.defaultValue}</code>
                                </p>
                            {/if}
                            {#if member.comment?.summary}
                                <Markdown source={Comment.combineDisplayParts(member.comment.summary)}/>
                            {/if}
                        </div>
                    </div>
                {/each}
            </section>
        {/each}
    </div>
</section>
