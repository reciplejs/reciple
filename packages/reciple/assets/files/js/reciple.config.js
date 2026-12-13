// @ts-check
import { Client, useEnvFile } from 'reciple';
import { Logger } from '@prtty/print';

export const client = new Client({
    token: process.env.TOKEN,
    intents: [
        'Guilds',
        'GuildMessages',
        'MessageContent'
    ]
});

/**
 * @types {import('reciple').Config}
 */
export const config = {
    token: useEnvFile().DISCORD_TOKEN,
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

export const logger = new Logger();
