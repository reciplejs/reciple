<script lang="ts">
    import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
    import { tick, type Component, type Snippet } from "svelte";
    import * as Command from "#lib/components/ui/command/index.js";
    import * as Popover from "#lib/components/ui/popover/index.js";
    import { Button } from "#lib/components/ui/button/index.js";
    import type { ClassValue } from 'cn';

    let {
        open = $bindable(false),
        value = $bindable(),
        ref = $bindable(null),
        items,
        label,
        icon,
        placeholder,
        class: className,
        onselect,
        trigger
    }: {
        open?: boolean;
        value?: string;
        items?: { label: string; value: string }[];
        ref?: HTMLButtonElement|null;
        label?: string;
        icon?: Component;
        placeholder?: string;
        class?: ClassValue;
        onselect?: (value: string) => void;
        trigger?: Snippet<[{ props: Record<string, unknown> }]>;
    } = $props();

    // We want to refocus the trigger button when the user selects
    // an item from the list so users can continue navigating the
    // rest of the form with the keyboard.
    function closeAndFocusTrigger() {
        open = false;

        tick().then(() => {
            ref?.focus();
        });
    }
</script>

<Popover.Root bind:open>
    <Popover.Trigger bind:ref>
        {#snippet child({ props })}
            {#if trigger}
                {@render trigger({ props })}
            {:else}
                <Button
                    {...props}
                    variant="outline"
                    class={["justify-between font-normal", className]}
                    role="combobox"
                    aria-expanded={open}
                >
                    <p class="flex items-center gap-2">
                        {#if icon}
                            {const Icon = $derived(icon)}
                            <Icon/>
                        {/if}
                        <span>{value || label}</span>
                    </p>
                    <ChevronDownIcon class="text-muted-foreground" />
                </Button>
            {/if}
        {/snippet}
    </Popover.Trigger>
    <Popover.Content class="p-0">
        <Command.Root>
            <Command.Input {placeholder}/>
            <Command.List>
                <Command.Empty>No items found.</Command.Empty>
                <Command.Group>
                    {#each items as item (item.value)}
                        <Command.Item
                            value={item.value}
                            data-checked={value === item.value}
                            onSelect={() => {
                                value = item.value;
                                closeAndFocusTrigger();
                                onselect?.(item.value);
                            }}
                        >
                            {item.label}
                        </Command.Item>
                    {/each}
                </Command.Group>
            </Command.List>
        </Command.Root>
    </Popover.Content>
</Popover.Root>
