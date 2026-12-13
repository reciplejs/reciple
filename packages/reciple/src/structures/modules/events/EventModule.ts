import { EventEmitter } from 'node:events';
import { Module } from '../Module.js';
import { ModuleType } from '../../../helpers/constants.js';
import type { Constructable } from 'discord.js';

const base = Module as Constructable<Omit<Module, 'module'|'onEnable'|'onReady'|'onDisable'>>;

export abstract class EventModule<Events extends EventModule.EventMap = EventModule.EventMap, Event extends keyof Events = keyof Events> extends base {
    public readonly module: ModuleType.Event = ModuleType.Event;
    public abstract emitter: EventEmitter;
    public abstract event: Event;

    public once?: boolean = false;

    public abstract onEvent(...args: Events[Event]): Promise<void>|void;

    public onEnable?(data: Module.EventData<boolean>): Promise<void>;
    public onReady?(data: Module.EventData<true>): Promise<void>;
    public onDisable?(data: Module.EventData<boolean>): Promise<void>;
}

export namespace EventModule {
    export type EventMap = Record<string|symbol, any>;
}
