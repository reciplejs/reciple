import { defineCommand } from 'citty';
import path from 'path';
import { RuntimeEnvironment } from '../../structures/utils/RuntimeEnvironment.js';
import { ConfigLoader } from '../../structures/loaders/ConfigLoader.js';
import { ModuleLoader } from '../../structures/loaders/ModuleLoader.js';
import { ProjectBuilder } from '../../structures/utils/ProjectBuilder.js';
import { ConfigLoaderError } from '../../structures/errors/ConfigError.js';
import debounce from 'debounce';
import { watch } from 'chokidar';
import { directories } from 'ignore-by-default';
import { colors } from '@prtty/prtty';

export default defineCommand({
    meta: {
        name: 'build',
        description: 'Build the project',
    },
    args: {
        root: {
            type: 'positional',
            required: false,
            valueHint: 'directory',
            description: 'The root directory of the project',
        },
        out: {
            type: 'string',
            required: false,
            default: 'dist',
            description: 'The output directory for the build',
            valueHint: 'directory'
        },
        minify: {
            type: 'boolean',
            default: false,
            description: 'Minify the output file',
            negativeDescription: 'Do not minify the output file'
        },
        watch: {
            type: 'boolean',
            default: false,
            description: 'Watch for changes and rebuild automatically'
        },
        register: {
            type: 'boolean',
            default: false,
            description: 'Register commands when starting the bot using the build output',
            negativeDescription: 'Do not register commands when starting the bot using the build output'
        }
    },
    setup: async ctx => {
        if (ctx.args.root) {
            RuntimeEnvironment.setCurrentDirectory(ctx.args.root);
        }
    },
    run: async ctx => {
        const entry = path.resolve(`index.js`);

        let building = false;

        const build = async () => {
            if (building) return;

            building = true;

            let config = await ConfigLoader.find().then(c => c?.load({ jiti: { moduleCache: false } }));

            if (!config?.filepath) {
                throw new ConfigLoaderError('Config not found.');
            }

            let modules = new ModuleLoader({
                ...config.data.config?.modules,
                jiti: {
                    ...config.data.config?.modules?.jiti,
                    moduleCache: false
                }
            });

            const builder = new ProjectBuilder({
                entry,
                modules: await modules.scan(),
                config: config.filepath,
                output: {
                    minify: ctx.args.minify
                }
            });

            await builder.build({ registerCommands: ctx.args.register });
        };

        const onBuild = debounce(
            async () => {
                console.clear();

                return build()
                    .then(() => console.log(colors.green(`Build completed successfully. ${ctx.args.watch ? 'Watching for changes...' : ''}`)))
                    .catch(err => {
                        console.error(err);
                        console.error(colors.red('Error occurred while building. Watching for changes...'));
                    })
                    .finally(() => building = false);
            },
            1000,
            { immediate: true }
        );

        if (!ctx.args.watch) {
            return onBuild.trigger();
        }

        const watcher = watch(
            ['src', '.env', ...ConfigLoader.filenames],
            { ignored: directories() }
        );

        watcher.on('change', () => {
            onBuild();
        });

        watcher.on('add', () => {
            onBuild();
        });

        watcher.on('addDir', () => {
            onBuild();
        });

        watcher.on('ready', () => {
            onBuild();
        });
    }
});
