import { logger, type Logger } from '@prtty/print';
import type { Client } from '@reciple/core';

export * from './helpers/constants.js';
export * from './helpers/types.js';

export * from './structures/errors/ConfigError.js';
export * from './structures/errors/ModuleLoaderError.js';
export * from './structures/loaders/ConfigLoader.js';
export * from './structures/loaders/ModuleLoader.js';
export * from './structures/managers/EventListenerManager.js';
export * from './structures/managers/ModuleManager.js';
export * from './structures/modules/BaseModule.js';
export * from './structures/modules/PostconditionModule.js';
export * from './structures/modules/PreconditionModule.js';
export * from './structures/modules/commands/ContextMenuCommandModule.js';
export * from './structures/modules/commands/MessageCommandModule.js';
export * from './structures/modules/commands/SlashCommandModule.js';
export * from './structures/modules/events/ClientEventModule.js';
export * from './structures/modules/events/EventModule.js';
export * from './structures/modules/events/RESTEventModule.js';
export * from './structures/utils/CLI.js';
export * from './structures/utils/Runner.js';
export * from './structures/utils/RuntimeEnvironment.js';
export * from './structures/validation/BaseModuleValidator.js';
export * from './structures/validation/CommandModuleValidator.js';
export * from './structures/validation/EventModuleValidator.js';
export * from './structures/validation/PostconditionModule.js';
export * from './structures/validation/PreconditionModule.js';

export * from '@reciple/core';

globalThis.useClient = () => {
    throw new Error('Client is not yet loaded.');
};

globalThis.useLogger = () => logger;

declare global {
    var useClient: () => Client;
    var useLogger: () => Logger;
}
