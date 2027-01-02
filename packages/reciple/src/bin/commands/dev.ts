import { RuntimeEnvironment } from '../../structures/utils/RuntimeEnvironment.js';
import { defineCommand } from 'citty';
import { watch } from 'chokidar';
import { ConfigLoader } from '../../structures/loaders/ConfigLoader.js';
import { directories } from 'ignore-by-default';
import { Runner } from '../../structures/utils/Runner.js';
import { ModuleLoader } from '../../structures/loaders/ModuleLoader.js';
import { EventListenerManager } from '../../structures/managers/EventListenerManager.js';
import debounce from 'debounce';

export default defineCommand({
    meta: {
        name: 'dev',
        description: 'Run the bot in development mode'
    },
    args: {
        root: {
            type: 'positional',
            required: false,
            valueHint: 'directory',
            description: 'The root directory of the project',
        },
        token: {
            type: 'string',
            alias: 't',
            required: false,
            description: 'The Discord bot token'
        },
        registerCommands: {
            type: 'boolean',
            alias: 'r',
            default: true,
            description: 'Whether to register commands on startup',
            negativeDescription: 'Do not register commands on startup'
        }
    },
    setup: async ctx => {
        if (ctx.args.root) {
            RuntimeEnvironment.setCurrentDirectory(ctx.args.root);
        }
    },
    run: async ctx => {
        const watcher = watch(
            ['src', '.env', ...ConfigLoader.filenames],
            { ignored: directories() }
        );

        let r: Runner|null = null;

        const start = async () => {
            if (r) {
                if (!r.stopping) {
                    await r.exit();
                    r = null;
                }

                return start();
            }

            const runner = r = new Runner();

            await runner.load({ token: ctx.args.token, cache: false });

            const moduleLoader = new ModuleLoader({
                ...runner.config?.modules,
                jiti: {
                    ...runner.config?.modules?.jiti,
                    moduleCache: false
                }
            });

            EventListenerManager.registerModuleLoaderEvents(runner.client!, moduleLoader);

            const files = await moduleLoader.scan();
            const modules = await moduleLoader.resolve(files);

            runner.client?.modules.add(modules);

            await runner.start({
                registerCommands: ctx.args.registerCommands
            });
        };

        const onStart = debounce(start, 1000, {
            immediate: true
        });

        watcher.on('change', () => {
            console.clear();
            onStart();
        });

        watcher.on('add', () => {
            console.clear();
            onStart();
        });

        watcher.on('addDir', () => {
            console.clear();
            onStart();
        });

        watcher.on('ready', () => {
            console.clear();
            onStart();
        });
    }
});
