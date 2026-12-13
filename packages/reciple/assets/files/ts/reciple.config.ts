import { Client, useEnvFile, type Config } from 'reciple';
import { Logger } from '@prtty/print';

export const client: Client = new Client({
    token: process.env.TOKEN,
    intents: [
        'Guilds',
        'GuildMessages',
        'MessageContent'
    ]
});

export const config: Config = {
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

export const logger: Logger = new Logger();
