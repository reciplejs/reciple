import { CommandType, type Client, type CommandManager } from '@reciple/core';
import type EventEmitter from 'node:events';
import { colors } from '@prtty/prtty';
import { Format } from '@reciple/utils';

export class EventListenerManager {
    public registeredEvents: EventListenerManager.RegisteredEvent[] = [];

    public register(event: EventListenerManager.RegisteredEvent): this {
        event.onEvent = event.onEvent.bind(event);

        if (event.once) {
            event.emitter.once(event.event, event.onEvent);
        } else {
            event.emitter.on(event.event, event.onEvent);
        }

        this.registeredEvents.push(event);
        return this;
    }

    public unregister(event: EventListenerManager.RegisteredEvent): this {
        event.emitter.removeListener(event.event, event.onEvent);
        this.registeredEvents = this.registeredEvents.filter(e => e !== event);
        return this;
    }

    public unregisterAll(): this {
        this.registeredEvents.forEach(event => this.unregister(event));
        this.registeredEvents = [];
        return this;
    }

    public registerProcessExitEvents(listener: (signal: NodeJS.Signals) => any): this {
        for (const event of EventListenerManager.processExitEvents) {
            this.register({ emitter: process, event, onEvent: listener });
        }

        return this;
    }

    public unregisterProcessExitEvents(listener: (signal: NodeJS.Signals) => any): this {
        for (const event of EventListenerManager.processExitEvents) {
            this.unregister({ emitter: process, event, onEvent: listener });
        }

        return this;
    }
}

export namespace EventListenerManager {
    export const processExitEvents = [
        'SIGHUP',
        'SIGINT',
        'SIGQUIT',
        'SIGABRT',
        'SIGALRM',
        'SIGTERM',
        'SIGBREAK',
        'SIGUSR2',
    ];

    export interface RegisteredEvent {
        event: string|symbol;
        emitter: EventEmitter;
        once?: boolean;
        onEvent: (...args: any) => any;
    }

    export function registerCommandsEventListeners(client: Client) {
        const defineCommandsEvent = <E extends keyof CommandManager.Events>(event: E, onEvent: (...args: CommandManager.Events[E]) => any): RegisteredEvent => ({
            emitter: client.commands!,
            event,
            onEvent
        });

        const events: RegisteredEvent[] = [
            defineCommandsEvent('applicationCommandsRegister', (commands, guildId) => client.logger?.log(colors.green(`📩 Registered ${colors.cyan(commands.size.toLocaleString())} application ${Format.plural(commands.size, 'command')}${guildId ? ` to guild ${colors.magenta(guildId)}` : colors.magenta(' globally')}.`))),
            defineCommandsEvent('commandExecute', (data) => client.logger?.debug(`Executed ${CommandType[data.command.type].toLowerCase()} command ${colors.cyan(`"${data.command.data.name}"`)} ${colors.magenta(`(${data.command.id})`)}`)),
        ];

        for (const event of events) {
            client.events.register(event);
        }
    }
}
