import { defineCommand } from 'citty';
import { RuntimeEnvironment } from '../../structures/utils/RuntimeEnvironment.js';
import { Runner } from '../../structures/utils/Runner.js';
import { ModuleLoader } from '../../structures/loaders/ModuleLoader.js';
import { EventListenerManager } from '../../structures/managers/EventListenerManager.js';
import { ModuleType } from '../../helpers/constants.js';
import { CommandManager, RecipleError } from '@reciple/core';
import { useLogger } from '../../helpers/hooks.js';
import { colors } from '@prtty/prtty';
import { Format } from '@reciple/utils';

export default defineCommand({
    meta: {
        name: 'register',
        description: 'Registers the commands of the project'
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
    setup: async ctx => {
        if (ctx.args.root) {
            RuntimeEnvironment.setCurrentDirectory(ctx.args.root);
        }
    },
    run: async ctx => {
        const runner = new Runner();

        await runner.load({ token: ctx.args.token });

        const moduleLoader = new ModuleLoader(runner.config?.modules);

        EventListenerManager.registerModuleLoaderEvents(runner.client!, moduleLoader);

        const files = await moduleLoader.scan();
        const modules = await moduleLoader.resolve(files);
        const commands = modules.filter(m => m.module === ModuleType.Command);
        const token = ctx.args.token ?? runner.config?.token;

        if (!token) {
            throw new RecipleError('No token provided. Please provide a token using the --token option or in the configuration file.');
        }

        await CommandManager.register({
            token,
            commands,
            ...runner.config?.commandsRegister
        });

        for (const guild of runner.config?.commandsRegister?.guilds ?? []) {
            useLogger().log(`📩 Registered ${colors.cyan(commands.length.toLocaleString())} application ${Format.plural(commands.length, 'command')} to guild ${colors.magenta(guild)}.`);
        }

        useLogger().log(`📩 Registered ${colors.cyan(commands.length.toLocaleString())} application ${Format.plural(commands.length, 'command')} ${colors.magenta('globally')}.`);
    }
});
