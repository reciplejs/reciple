import { defineCommand } from 'citty';
import { RuntimeEnvironment } from '../../structures/utils/RuntimeEnvironment.js';
import { Runner } from '../../structures/utils/Runner.js';
import { ModuleLoader } from '../../structures/loaders/ModuleLoader.js';
import { EventListenerManager } from '../../structures/managers/EventListenerManager.js';

export default defineCommand({
    meta: {
        name: 'start',
        description: 'Runs the reciple bot'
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
        }
    },
    run: async ctx => {
        if (ctx.args.root) {
            RuntimeEnvironment.setCurrentDirectory(ctx.args.root);
        }

        const runner = new Runner();

        await runner.load({ token: ctx.args.token });

        const moduleLoader = new ModuleLoader(runner.config?.modules);

        EventListenerManager.registerModuleLoaderEvents(runner.client!, moduleLoader);

        const files = await moduleLoader.scan();
        const modules = await moduleLoader.resolve(files);

        runner.logger?.log('Scanned modules:', files);
        runner.logger?.log('Resolved modules:', modules);

        runner.client?.modules.add(modules);

        await runner.login();
    }
});
