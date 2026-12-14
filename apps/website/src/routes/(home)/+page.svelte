<script lang="ts">
    import { resolve } from '$app/paths';
    import { Button } from '#lib/components/ui/button/index.ts';
    import { ArrowRightIcon, CodeXmlIcon, SunMoonIcon } from '@lucide/svelte';
    import { SiGithub } from '@icons-pack/svelte-simple-icons';
    import { toggleMode } from 'mode-watcher';
    import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../lib/components/ui/card';
    import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../lib/components/ui/tabs';
    import {
        CodeBlock,
        CodeBlockActions,
        CodeBlockContent,
        CodeBlockCopyButton,
        CodeBlockHeader,
        CodeBlockLine,
        CodeBlockTitle
    } from '../../lib/components/ui/code-block';
    import { useHighlightedCode } from '../../lib/hooks/use-highlighted-code.svelte';

    const installCommands = {
        npm: 'npx reciple@latest create my-bot',
        pnpm: 'pnpx reciple@latest create my-bot',
        bun: 'bunx reciple@latest create my-bot'
    };

    const commandExample = [
        "import { ApplicationIntegrationType } from 'discord.js';",
        "import { SlashCommandBuilder, SlashCommandModule, type SlashCommand } from 'reciple';",
        '',
        'export class PingCommand extends SlashCommandModule {',
        '    public data = new SlashCommandBuilder()',
        "        .setName('ping')",
        '        .setIntegrationTypes(',
        '            ApplicationIntegrationType.GuildInstall,',
        '            ApplicationIntegrationType.UserInstall',
        '        )',
        "        .setDescription('Replies with Pong!')",
        '        .toJSON();',
        '',
        '    public async onExecute({ interaction }: SlashCommand.ExecuteData): Promise<void> {',
        "        await interaction.reply('Pong!');",
        '    }',
        '}',
        '',
        'export default new PingCommand();'
    ].join('\n');

    const lines = useHighlightedCode(
        () => commandExample,
        () => 'typescript'
    );

    let currentTab: keyof typeof installCommands = $state('npm');
</script>

<header class="flex justify-center w-full px-4">
    <div class="container flex items-center justify-between py-4 border-b">
        <a
            href={resolve('/(home)')}
            class="text-2xl font-bold tracking-tight min-w-20"
        >
            <span>reciple</span>
        </a>
        <nav class="flex gap-5 font-medium text-muted-foreground">
            <a href="#docs">
                Docs
            </a>
            <a href="#examples">
                Guide
            </a>
            <a href="#community">
                Community
            </a>
        </nav>
        <div class="flex gap-2 min-w-20 justify-end">
            <Button
                size="icon-lg"
                variant="outline"
                onclick={toggleMode}
            >
                <SunMoonIcon class="size-4.5"/>
            </Button>
            <Button
                size="icon-lg"
                variant="outline"
                href="##"
            >
                <SiGithub class="size-4.5"/>
            </Button>
        </div>
    </div>
</header>

<main class="w-full min-h-130 flex flex-col items-center px-4">
    <div class="container grid md:grid-cols-2 gap-5">
        <div class="flex flex-col justify-center gap-4 min-h-100">
            <h1 class="text-6xl sm:text-6xl lg:text-7xl font-heading font-bold tracking-tight">
                Make your next bot <span class="text-primary">your best one.</span>
            </h1>
            <p class="text-lg text-muted-foreground tracking-tight leading-tight">
                A Discord.js framework that doesn't get in your way.
            </p>
            <div class="flex gap-2">
                <Button
                    variant="default"
                    size="lg"
                >
                    Get Started
                    <ArrowRightIcon/>
                </Button>
                <Button
                    variant="outline"
                    size="lg"
                >
                    Documentation
                    <CodeXmlIcon/>
                </Button>
            </div>
        </div>
        <div class="flex justify-center items-center relative">
            <Card class="w-full md:max-w-130 relative rotate-2 border-2 border-primary shadow-primary/20 shadow-2xl">
                <CardHeader>
                    <CardTitle class="text-sm text-center relative">
                        ~/projects/
                        <div class="flex gap-1 absolute top-0 left-0 items-center h-full">
                            <span class="size-2 rounded-full bg-red-500"></span>
                            <span class="size-2 rounded-full bg-yellow-500"></span>
                            <span class="size-2 rounded-full bg-green-500"></span>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Tabs bind:value={currentTab}>
                        <TabsList>
                            {#each Object.keys(installCommands) as key}
                                <TabsTrigger value={key}>{key}</TabsTrigger>
                            {/each}
                        </TabsList>
                        <CodeBlock>
                            <CodeBlockActions>
                                <CodeBlockCopyButton value={installCommands[currentTab]}/>
                            </CodeBlockActions>
                            {#each Object.entries(installCommands) as [key, command]}
                                <TabsContent value={key}>
                                    <CodeBlockContent code={command}/>
                                </TabsContent>
                            {/each}
                        </CodeBlock>
                    </Tabs>
                </CardContent>
                <CardFooter>
                    <p class="text-sm text-muted-foreground">
                        <span class="text-primary">✳</span>
                        Installs everything in one command
                    </p>
                </CardFooter>
            </Card>
        </div>
    </div>
    <section class="container grid items-center gap-10 border-t py-20 md:grid-cols-2">
        <div class="flex max-w-lg flex-col gap-5">
            <h2 class="text-4xl font-heading font-bold tracking-tight sm:text-5xl">
                Every <span class="font-mono text-primary">/command</span> is a module
            </h2>
            <p class="text-lg leading-tight text-muted-foreground">
                Keep command data and interaction logic together in a focused, easy-to-follow module.
            </p>
        </div>

        <CodeBlock class="border border-primary shadow-xl shadow-primary/10">
            <CodeBlockHeader>
                <CodeBlockTitle class="font-mono text-xs">src/commands/PingCommand.ts</CodeBlockTitle>
                <CodeBlockActions>
                    <CodeBlockCopyButton value={commandExample}/>
                </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent lineNumbers>
                {#each lines.current as line}
                    <CodeBlockLine code={line}/>
                {/each}
            </CodeBlockContent>
        </CodeBlock>
    </section>
</main>

