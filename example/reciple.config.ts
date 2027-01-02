import { Client, useEnvFile, type Config } from 'reciple';
import { Logger, LogLevel } from '@prtty/print';

export const client: Client = new Client({
    intents: [
        'Guilds',
        'GuildMessages',
        'MessageContent'
    ]
});

export const config: Config = {
    token: useEnvFile().DISCORD_TOKEN,
    commandsRegister: {
        global: true,
        guilds: []
    },
    modules: {
        rootDir: './src',
        modules: ['./*.{ts,js,tsx,jsx}', './**/*.{ts,js,tsx,jsx}'],
        jiti: {
            jsx: {
                runtime: 'automatic',
                importSource: '@reciple/jsx'
            }
        }
    }
};

export const logger = new Logger({
    logLevel: LogLevel.Debug,
    writeLevel: LogLevel.Debug
});

export const sharding = {
    mode: 'process'
};
