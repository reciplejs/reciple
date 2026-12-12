import { type Logger } from '@prtty/print';
import { ConfigLoader } from '../loaders/ConfigLoader.js';
import { CommandType, type Client, type Config } from '@reciple/core';
import { ConfigLoaderError } from '../errors/ConfigError.js';
import type { ShardingManagerOptions } from 'discord.js';
import { Format, resolveEnvProtocol } from '@reciple/utils';
import { ModuleManager } from '../managers/ModuleManager.js';
import { EventListenerManager } from '../managers/EventListenerManager.js';
import { colors } from '@prtty/prtty';
import { useClient, useLogger } from '../../helpers/hooks.js';
import { RuntimeEnvironment } from './RuntimeEnvironment.js';
import { setTimeout } from 'node:timers/promises';

export class Runner {
    public config?: Config;
    public client?: Client;
    public logger?: Logger;
    public sharding?: ShardingManagerOptions;
    public token?: string;

    public stopping: boolean = false;

    public async load(options?: Runner.LoadOptions): Promise<void> {
        const config = options?.config ?? await ConfigLoader.find() ?? undefined;

        if (!config) {
            throw new ConfigLoaderError('No config found.');
        }

        if (config instanceof ConfigLoader) {
            await config.load({
                jiti: {
                    moduleCache: options?.cache
                }
            });
        }

        const data = config instanceof ConfigLoader ? config.data : config;

        this.config = data.config;
        this.client = data.client;
        this.logger = data.logger;
        this.sharding = data.sharding;

        this.token = options?.token ?? this.config?.token;
        this.token = (this.token && resolveEnvProtocol(this.token)) ?? this.token;

        this.client.logger = this.logger;
        this.client.modules = new ModuleManager(this.client);
        this.client.events = new EventListenerManager();

        Reflect.set(useClient, 'client', this.client);
        Reflect.set(useLogger, 'logger', this.logger);
    }

    public async start(): Promise<void> {
        if (!this.client) {
            throw new Error('Client not initialized.');
        }

        this.stopping = false;

        EventListenerManager.registerModuleEventListeners(this.client);

        Object.assign(this.client, {
            _onBeforeLogin: async () => {
                this.logger?.debug('Enabling modules...');
                await this.client!.modules.enable();

                this.client?.once('clientReady', async () => {
                    if (!this.client?.isReady()) return;

                    EventListenerManager.registerCommandsEventListeners(this.client);

                    await this.client.modules.ready();

                    await this.client.commands.registerApplicationCommands({
                        ...this.config?.applicationCommandsRegister,
                        commands: this.client.commands.applicationCommands
                    });

                    const commands = {
                        contextMenus: this.client.commands.cache.filter(c => c.type === CommandType.ContextMenu).size,
                        message: this.client.commands.cache.filter(c => c.type === CommandType.Message).size,
                        slash: this.client.commands.cache.filter(c => c.type === CommandType.Slash).size
                    };

                    this.logger?.log(`🔑 Logged in as ${colors.bold(colors.cyan(this.client.user.displayName))} ${colors.magenta(`(${this.client.user.id})`)}`);
                    this.logger?.log(` ├─ Loaded ${colors.green(this.client.modules.cache.size.toLocaleString())} ${Format.plural(this.client.modules.cache.size, 'module')}.`);
                    this.logger?.log(` ├─ Loaded ${colors.green(commands.contextMenus.toLocaleString())} context menu ${Format.plural(commands.contextMenus, 'command')}.`);
                    this.logger?.log(` ├─ Loaded ${colors.green(commands.message.toLocaleString())} message ${Format.plural(commands.message, 'command')}.`);
                    this.logger?.log(` ├─ Loaded ${colors.green(commands.slash.toLocaleString())} slash ${Format.plural(commands.slash, 'command')}.`);
                    this.logger?.log(` ├─ Loaded ${colors.green(this.client.preconditions.cache.size.toLocaleString())} global ${Format.plural(this.client.preconditions.cache.size, 'precondition')}.`);
                    this.logger?.log(` └─ Loaded ${colors.green(this.client.postconditions.cache.size.toLocaleString())} global ${Format.plural(this.client.postconditions.cache.size, 'postcondition')}.`);

                    if (this.client.commands.cache.some(c => c.type === CommandType.Message) && !this.client.options.intents.has(['GuildMessages', 'MessageContent'])) {
                        const missingIntents = (
                            [
                                'GuildMessages',
                                'MessageContent'
                            ] as const
                        ).filter(intent => !this.client!.options.intents.has(intent));

                        this.logger?.warn(
                            colors.yellow().bold(`Message commands are enabled, but the following intents are not enabled:\n`) +
                            `${missingIntents.map(s => `  • ${colors.redBright(s)}`).join('\n')}`
                        );
                    }

                    process.stdin.resume();
                });
            },
            _onBeforeDestroy: async () => {
                await this.client?.modules.disable();
            }
        });

        this.logger?.debug('Logging in...');
        await this.client.login(this.token);


        this.client.events.register({
            event: RuntimeEnvironment.exitEvents,
            emitter: process,
            once: true,
            onEvent: signal => !this.stopping && this.exit({ signal, exitProcess: true })
        });
    }

    public async exit(options?: Runner.ExitOptions): Promise<void> {
        const signal = options?.signal;
        const exitCode = typeof options?.exitProcess === 'number'
            ? options?.exitProcess
            : options?.exitProcess
                ? 0
                : undefined;

        if (this.stopping) return;

        this.stopping = true;

        this.logger?.warn(`Received exit signal: ${signal || 'unknown'}`);

        await this.client?.destroy();
        this.client?.events.unregisterAll();

        await setTimeout(10);

        this.logger?.warn(`Process exited. ${colors.yellow(`(${signal || 'unknown'}) ${signal ? RuntimeEnvironment.exitEventsDescription[signal] : ''}`)}`);
        this.logger?.closeFileWriteStream();

        if (exitCode !== undefined) {
            process.exit(exitCode);
        }
    }
}

export namespace Runner {
    export interface LoadOptions {
        config?: ConfigLoader|ConfigLoader.Data;
        token?: string;
        cache?: boolean;
    }

    export interface ExitOptions {
        signal?: NodeJS.Signals;
        exitProcess?: boolean|number;
    }
}
