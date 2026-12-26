<script lang="ts">
    import '@twinkleplop/theme-github';
    import '#lib/styles/markdown.css';
    import Markdown from 'mdsvex/Markdown.svelte';
    import { mdsvexHighlighter, proseClasses } from '#lib/helpers/constants.js';
    import type { ComponentProps } from 'svelte';

    let props: ComponentProps<typeof Markdown> = $props();
</script>

<div class={proseClasses}>
    <Markdown
        highlight={props.highlight ?? mdsvexHighlighter}
        {...props}
    />
</div>
