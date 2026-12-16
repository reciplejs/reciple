<script lang="ts">
    import Markdown from 'mdsvex/Markdown.svelte';
    import { proseClasses } from '#lib/helpers/constants.js';

    let { data } = $props();
</script>

<div class={proseClasses}>
    <Markdown
        source={data.documentation.readme ?? 'No readme available.'}
    />
</div>
