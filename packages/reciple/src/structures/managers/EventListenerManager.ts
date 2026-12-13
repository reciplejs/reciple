import { type Client, type CommandManager } from '@reciple/core';
import type EventEmitter from 'node:events';
import { colors } from '@prtty/prtty';
import { Format } from '@reciple/utils';
import type { ModuleManager } from './ModuleManager.js';
import type { ModuleLoader } from '../loaders/ModuleLoader.js';
import { Module } from '../modules/Module.js';
import { ApplicationCommandType, isJSONEncodable, type ClientEvents } from 'discord.js';

export class EventListenerManager {
    public registeredEvents: EventListenerManager.RegisteredEvent[] = [];

    public register(event: EventListenerManager.RegisteredEvent): this {
        event.onEvent = event.onEvent.bind(event);

        const events = Array.isArray(event.event) ? event.event : [event.event];

        if (event.once) {
            for (const e of events) {
                event.emitter.once(e, event.onEvent);
            }
        } else {
            for (const e of events) {
                event.emitter.on(e, event.onEvent);
            }
        }

        this.registeredEvents.push(event);
        return this;
    }

    public unregister(event: EventListenerManager.RegisteredEvent): this {
        const events = Array.isArray(event.event) ? event.event : [event.event];

        for (const e of events) {
            event.emitter.removeListener(e, event.onEvent);
        }

        this.registeredEvents = this.registeredEvents.filter(e => e !== event);
        return this;
    }

    public unregisterAll(): this {
        this.registeredEvents.forEach(event => this.unregister(event));
        this.registeredEvents = [];
        return this;
    }
}

export namespace EventListenerManager {
    export interface RegisteredEvent {
        event: string|symbol|(string|symbol)[];
        emitter: EventEmitter;
        once?: boolean;
        onEvent: (...args: any) => any;
    }

    export function registerModuleEventListeners(client: Client, moduleLoader?: ModuleLoader) {
        const defineModuleManagerEvent = <E extends keyof ModuleManager.Events>(event: E, onEvent: (...args: ModuleManager.Events[E]) => any): RegisteredEvent => ({ emitter: client.modules, event, onEvent });
        const defineClientEvent = <E extends keyof ClientEvents>(event: E, onEvent: (...args: ClientEvents[E]) => any): RegisteredEvent => ({ emitter: client, event, onEvent });

        const events: RegisteredEvent[] = [
            defineModuleManagerEvent('beforeEnable', (module) => client.logger?.log(`Enabling module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('enabled', (module) => client.logger?.log(`Enabled module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('beforeReady', (module) => client.logger?.log(`Preparing module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('ready', (module) => client.logger?.log(`Ready module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('beforeDisable', (module) => client.logger?.log(`Disabling module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('disabled', (module) => client.logger?.log(`Disabled module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleManagerEvent('enableError', (module, error) => client.logger?.error(`Failed to enable module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}:`, error)),
            defineModuleManagerEvent('readyError', (module, error) => client.logger?.error(`Failed to ready module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}:`, error)),
            defineModuleManagerEvent('disableError', (module, error) => client.logger?.error(`Failed to disable module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}:`, error)),
            defineClientEvent('debug', (message) => client.logger?.debug(message)),
        ];

        for (const event of events) {
            client.events.register(event);
        }
    }

    export function registerModuleLoaderEvents(client: Client, moduleLoader: ModuleLoader) {
        const defineModuleLoaderEvent = <E extends keyof ModuleLoader.Events>(event: E, onEvent: (...args: ModuleLoader.Events[E]) => any): RegisteredEvent => ({ emitter: moduleLoader, event, onEvent });

        const events: RegisteredEvent[] = [
            defineModuleLoaderEvent('resolvingMany', () => client.logger?.log(colors.green('🔍 Resolving modules...'))),
            defineModuleLoaderEvent('resolvedMany', (modules) => client.logger?.log(colors.green(`✅ Resolved ${modules.length} ${Format.plural(modules.length, 'module')}.`))),
            defineModuleLoaderEvent('resolving', (filepath) => client.logger?.debug(`Resolving module ${colors.cyan(`"${filepath}"`)}`)),
            defineModuleLoaderEvent('resolved', (module) => client.logger?.debug(`Resolved module ${colors.cyan(`"${Module.getFilepath(module) || module.id}"`)}`)),
            defineModuleLoaderEvent('resolveError', (error) => client.logger?.error(`Failed to resolve module:`, error)),
        ];

        for (const event of events) {
            client.events.register(event);
        }
    }

    export function registerCommandsEventListeners(client: Client) {
        const defineCommandsEvent = <E extends keyof CommandManager.Events>(event: E, onEvent: (...args: CommandManager.Events[E]) => any): RegisteredEvent => ({
            emitter: client.commands!,
            event,
            onEvent
        });

        const commandTypeNames: Partial<Record<ApplicationCommandType, string>> = {
            [ApplicationCommandType.ChatInput]: 'slash',
            [ApplicationCommandType.User]: 'user context menu',
            [ApplicationCommandType.Message]: 'message context menu'
        }

        const events: RegisteredEvent[] = [
            defineCommandsEvent('registeredGlobal', commands => client.logger?.log(colors.green(`📩 Registered ${colors.cyan(commands.size.toLocaleString())} application ${Format.plural(commands.size, 'command')} ${colors.magenta('globally')}.`))),
            defineCommandsEvent('registeredGuild', (commands, guildId) => client.logger?.log(colors.green(`📩 Registered ${colors.cyan(commands.size.toLocaleString())} application ${Format.plural(commands.size, 'command')} to guild ${colors.magenta(guildId)}.`))),
            defineCommandsEvent('execute', ({ command }) => {
                const data = isJSONEncodable(command.data) ? command.data.toJSON() : command.data;

                client.logger?.debug(`Executed ${commandTypeNames[data.type ?? ApplicationCommandType.ChatInput]} command ${colors.cyan(`"${data.name}"`)}.`);
            }),
        ];

        for (const event of events) {
            client.events.register(event);
        }
    }
}
