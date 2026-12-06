import { logger as defaultLogger, type Logger } from '@prtty/print';
import { RecipleError, type Client } from '@reciple/core';

export function useClient(): Client {
    // @ts-expect-error
    const client = useClient.client;
    if (client) return client;
    throw new RecipleError('useClient is not implemented.');
}

export function useLogger(): Logger {
    // @ts-expect-error
    return useLogger.logger ?? defaultLogger;
}
