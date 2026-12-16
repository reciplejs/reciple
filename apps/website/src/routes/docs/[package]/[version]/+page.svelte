<script lang="ts">
    import '@twinkleplop/theme-github';
    import Markdown from 'mdsvex/Markdown.svelte';
    import { proseClasses } from '#lib/helpers/constants.js';
    import { markdownOptions } from '#lib/helpers/markdown.svelte.ts';

    let { data } = $props();
</script>

<div class={proseClasses}>
    <Markdown
        {...markdownOptions}
        source={data.documentation.readme ?? 'No readme available.'}
    />
</div>
