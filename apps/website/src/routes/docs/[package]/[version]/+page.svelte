<script lang="ts">
    import Markdown from '#lib/components/shared/Markdown.svelte';

    let { data } = $props();
</script>

<Markdown
    source={data.documentation.readme ?? 'No readme available.'}
/>
