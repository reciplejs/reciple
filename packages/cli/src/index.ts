import { logger, type Logger } from '@prtty/print';
import type { Client } from '@reciple/core';

export * from '@reciple/core';

globalThis.useClient = () => {
    throw new Error('Client is not yet loaded.');
};

globalThis.useLogger = () => logger;

declare global {
    var useClient: () => Client;
    var useLogger: () => Logger;
}
