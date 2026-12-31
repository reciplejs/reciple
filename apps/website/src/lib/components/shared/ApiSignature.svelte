<script lang="ts">
    import { Comment, ReflectionKind, type SignatureReflection } from 'typedoc/browser';
    import { CodeXmlIcon, ExternalLinkIcon } from '@lucide/svelte';
    import { Button } from '#lib/components/ui/button/index.js';
    import Markdown from '#lib/components/shared/Markdown.svelte';
    import TypeExpression from '#lib/components/shared/TypeExpression.svelte';
    import type { Documentation } from '#lib/classes/Documentation.js';
    import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';

    let {
        signature,
        documentation
    }: {
        signature: SignatureReflection;
        documentation: Documentation;
    } = $props();

    let parameters = $derived(signature.parameters ?? []);
    let summary = $derived(Comment.combineDisplayParts(signature.comment?.summary));
    let sourceUrl = $derived(signature.sources?.[0]?.url ?? signature.parent.sources?.[0]?.url);
    let overloads = $derived(signature.parent.getAllSignatures());
    let overloadNumber = $derived(overloads.indexOf(signature) + 1);
    let access = $derived(
        signature.parent.flags.isPrivate
            ? { label: 'Private', class: 'bg-destructive/10 text-destructive' }
            : signature.parent.flags.isProtected
                ? { label: 'Protected', class: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' }
                : { label: 'Public', class: 'bg-primary/10 text-primary' }
    );
    let codeLines = useHighlightedCode(() => signature.toString(), () => 'typescript');
</script>

{#snippet highlightedSignature()}
    <code>{#each codeLines.current as line, lineIndex}
        {#if typeof line === 'string'}
            {line}
        {:else}
            {#each line as token, tokenIndex (tokenIndex)}
                <span class={token.class} style={token.style}>{token.content}</span>
            {/each}
        {/if}
        {#if lineIndex < codeLines.current.length - 1}{'\n'}{/if}
    {/each}</code>
{/snippet}

<article class="grid gap-3 border-s-2 border-primary/40 py-2 ps-4">
    <header class="flex flex-wrap items-center gap-2">
        <CodeXmlIcon class="size-4 shrink-0 text-primary"/>
        <span class="font-semibold">{signature.name}</span>
        <span class="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
            {ReflectionKind.singularString(signature.kind)}
        </span>
        <span class={`rounded-full px-2 py-0.5 text-xs ${access.class}`}>{access.label}</span>
        {#if overloads.length > 1}
            <span class="text-xs text-muted-foreground">Overload {overloadNumber} of {overloads.length}</span>
        {/if}
        <span class="text-xs text-muted-foreground">
            {parameters.length} {parameters.length === 1 ? 'parameter' : 'parameters'}
            {signature.type ? ' · returns a value' : ' · no return value'}
        </span>
        {#if sourceUrl}
            <Button
                size="sm"
                variant="ghost"
                class="ms-auto h-7 gap-1 px-2 text-xs"
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
            >
                Source
                <ExternalLinkIcon class="size-3"/>
            </Button>
        {/if}
    </header>

    <pre class="overflow-x-auto rounded-md border bg-foreground/5 p-3 text-sm whitespace-pre-wrap wrap-anywhere">{@render highlightedSignature()}</pre>

    {#if summary}
        <Markdown source={summary}/>
    {/if}

    {#if parameters.length}
        <div class="grid gap-2">
            <h4 class="text-sm font-semibold">Parameters</h4>
            <ul class="grid gap-2">
                {#each parameters as parameter}
                    <li class="grid gap-1">
                        <code class="text-sm">
                            {parameter.flags.isRest ? '...' : ''}{parameter.name}{parameter.flags.isOptional ? '?' : ''}:
                            {#if parameter.type}
                                <TypeExpression type={parameter.type} {documentation}/>
                            {:else}
                                unknown
                            {/if}
                        </code>
                        {#if parameter.defaultValue}
                            <span class="text-xs text-muted-foreground">Default: <code>{parameter.defaultValue}</code></span>
                        {/if}
                        {#if parameter.comment?.summary}
                            <Markdown source={Comment.combineDisplayParts(parameter.comment.summary)}/>
                        {/if}
                    </li>
                {/each}
            </ul>
        </div>
    {/if}

    {#if signature.type}
        <p class="text-sm">
            <span class="font-semibold">Returns:</span>
            <code><TypeExpression type={signature.type} {documentation}/></code>
        </p>
    {/if}
</article>
