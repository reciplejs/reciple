<script lang="ts">
    import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarInset, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuSub, SidebarMenuSubItem, SidebarMenuSubButton, SidebarMenuItem, useSidebar } from '#lib/components/ui/sidebar/index.ts';
    import { page } from '$app/state';
    import { ChevronRightIcon, PackageIcon, PanelLeftCloseIcon, PanelLeftOpenIcon, SunMoonIcon, TagsIcon } from '@lucide/svelte';
    import type { Documentation } from '#lib/classes/Documentation.ts';
    import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '#lib/components/ui/collapsible/index.ts';
    import { cn } from 'cn';
    import { Button } from '#lib/components/ui/button/index.ts';
    import { SiGithub } from '@icons-pack/svelte-simple-icons';
    import { toggleMode } from 'mode-watcher';
    import { resolve } from '$app/paths';
    import { docs } from '#lib/helpers/constants.ts';
    import { Combobox } from '#lib/components/ui/combobox/index.ts';
    import { goto } from '$app/navigation';

    let { children } = $props();

    let documentation = $derived(page.data.documentation as Documentation|undefined);
    let sidebarMenus = $derived(documentation?.sidebarMenus ?? []);
</script>

<SidebarProvider style="--sidebar-width: 20rem;">
    <Sidebar>
        <SidebarHeader>
            <Button
                size="lg"
                variant="ghost"
                class="font-bold text-2xl justify-start w-fit"
                href={resolve('/(home)')}
            >
                reciple
            </Button>
            {#if documentation}
                {#await docs.fetchPackages() then packages}
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <Combobox
                                items={packages.map(pkg => ({ label: pkg, value: pkg }))}
                                placeholder="Search package..."
                                label="Select a package"
                                value={documentation?.name}
                                icon={PackageIcon}
                                class="w-full font-semibold"
                                onselect={(value: string) => goto(resolve('/docs/[package]', { package: value }))}
                            />
                        </SidebarMenuItem>
                    </SidebarMenu>
                {/await}
                {#await docs.fetchVersions({ package: documentation.name }) then versions}
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <Combobox
                                items={versions.map(version => ({ label: version, value: version }))}
                                placeholder="Search versions..."
                                label="Select a version"
                                value={documentation?.version}
                                icon={TagsIcon}
                                class="w-full font-semibold"
                                onselect={(value: string) => goto(resolve('/docs/[package]/[version]', { package: documentation.name, version: value }))}
                            />
                        </SidebarMenuItem>
                    </SidebarMenu>
                {/await}
            {/if}
        </SidebarHeader>
        <SidebarContent>
            {#if documentation}
                <SidebarGroup>
                    <SidebarGroupLabel>
                        Documentation
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {#each sidebarMenus as menu}
                            <Collapsible class="group/collapsible" open={menu.open ?? true}>
                                {#snippet child({ props })}
                                    <SidebarMenuItem {...props}>
                                        <CollapsibleTrigger>
                                            {#snippet child({ props })}
                                                <SidebarMenuButton
                                                    {...props}
                                                    tooltipContent={menu.label}
                                                    class="font-semibold"
                                                >
                                                    {#if menu.icon}
                                                        {@const Icon = menu.icon}
                                                        <Icon/>
                                                    {/if}
                                                    <span>{menu.label}</span>
                                                    <ChevronRightIcon class="ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"/>
                                                </SidebarMenuButton>
                                            {/snippet}
                                        </CollapsibleTrigger>
                                        <CollapsibleContent>
                                            <SidebarMenuSub class="gap-0">
                                                {#each menu.items as item}
                                                    {@const isActive = page.url.pathname == item.href}
                                                    <SidebarMenuSubItem>
                                                        <SidebarMenuSubButton>
                                                            {#snippet child({ props })}
                                                                <a
                                                                    {...props}
                                                                    href={item.href}
                                                                    title={item.label}
                                                                    class={cn(
                                                                        props.class ?? '',
                                                                        isActive && 'font-semibold',
                                                                    )}
                                                                >
                                                                    <span class:text-primary={isActive}>{item.label}</span>
                                                                </a>
                                                            {/snippet}
                                                        </SidebarMenuSubButton>
                                                    </SidebarMenuSubItem>
                                                {/each}
                                            </SidebarMenuSub>
                                        </CollapsibleContent>
                                    </SidebarMenuItem>
                                {/snippet}
                            </Collapsible>
                        {/each}
                    </SidebarMenu>
                </SidebarGroup>
            {/if}
        </SidebarContent>
    </Sidebar>
    <SidebarInset>
        {@const sidebar = useSidebar()}
        <header class="flex gap-2 px-4 py-2 items-center">
            <Button
                size="icon-lg"
                variant="secondary"
                onclick={sidebar.toggle}
            >
                {#if sidebar.isMobile ? !sidebar.openMobile : !sidebar.open}
                    <PanelLeftOpenIcon/>
                {:else}
                    <PanelLeftCloseIcon/>
                {/if}
            </Button>
            <h1 class="text-lg font-semibold w-full truncate">
                {page.url.pathname.split('/').at(-1)}
            </h1>
            <div class="flex gap-1 ms-auto">
                <Button
                    size="icon-lg"
                    variant="secondary"
                    onclick={toggleMode}
                >
                    <SunMoonIcon class="size-4.5"/>
                </Button>
                <Button
                    size="icon-lg"
                    variant="secondary"
                    href="##"
                >
                    <SiGithub class="size-4.5"/>
                </Button>
            </div>
        </header>
        <section class="size-full p-4 pt-0 relative @container">
            {@render children?.()}
        </section>
    </SidebarInset>
</SidebarProvider>
