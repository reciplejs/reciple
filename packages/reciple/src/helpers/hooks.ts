import { logger as defaultLogger, type Logger } from '@prtty/print';
import { RecipleError, type Client } from '@reciple/core';
import { config as loadEnvFile } from 'dotenv';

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

export function useEnvFile(filepath: string = '.env'): NodeJS.ProcessEnv {
    loadEnvFile({ path: filepath });

    return process.env;
}
