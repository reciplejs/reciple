<script lang="ts">
    import { makeRecursiveVisitor, type DeclarationReflection, type SomeType } from 'typedoc/browser';
    import { resolve } from '$app/paths';
    import { Documentation } from '#lib/classes/Documentation.js';
    import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';

    let {
        type,
        documentation
    }: {
        type: SomeType;
        documentation: Documentation;
    } = $props();

    let source = $derived(type.toString());
    let lines = useHighlightedCode(() => source, () => 'typescript');
    let links = $derived.by(() => {
        const references = new Map<string, Set<DeclarationReflection>>();
        const links = new Map<string, string>();

        type.visit(makeRecursiveVisitor({
            reference(reference) {
                const reflection = reference.reflection;

                if (!reflection?.isDeclaration() || reflection.project !== documentation.project) {
                    return;
                }

                const targets = references.get(reflection.name) ?? new Set<DeclarationReflection>();
                targets.add(reflection);
                references.set(reflection.name, targets);
            }
        }));

        for (const [name, targets] of references) {
            if (targets.size !== 1) {
                continue;
            }

            const [reflection] = targets;

            if (reflection) {
                links.set(name, resolve('/docs/[package]/[version]/[...slug]', {
                    package: documentation.name,
                    version: documentation.version,
                    slug: Documentation.toPathname(reflection)
                }));
            }
        }

        return links;
    });
</script>

<span class="whitespace-pre-wrap">
    {#each lines.current as line, lineIndex}
        {#if typeof line === 'string'}
            {line}
        {:else}
            {#each line as token, tokenIndex (tokenIndex)}
                {const href = $derived(links.get(token.content))}
                {#if href}
                    <a
                        href={href}
                        class={`${token.class ?? ''} text-primary underline-offset-2 hover:underline`}
                        style={token.style}
                    >{token.content}</a>
                {:else}
                    <span class={token.class} style={token.style}>{token.content}</span>
                {/if}
            {/each}
        {/if}
        {#if lineIndex < lines.current.length - 1}{'\n'}{/if}
    {/each}
</span>
