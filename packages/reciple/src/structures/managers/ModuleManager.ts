import { type Client } from '@reciple/core';
import type { AnyModule } from '../../helpers/types.js';
import EventEmitter from 'node:events';
import { Collection, normalizeArray, type RestOrArray } from 'discord.js';
import { ModuleType } from '../../helpers/constants.js';

export class ModuleManager extends EventEmitter<ModuleManager.Events> {
    public cache: Collection<string, AnyModule> = new Collection();

    public readonly client: Client;

    public constructor(client: Client) {
        super();

        this.client = client;
    }

    public async add(...modules: RestOrArray<AnyModule>): Promise<void> {
        modules = normalizeArray(modules);

        for (const module of modules) {
            this.cache.set(module.id, module);
            this.emit('added', module);
        }
    }

    public async remove(...modules: RestOrArray<AnyModule>): Promise<void> {
        modules = normalizeArray(modules);

        for (const module of modules) {
            this.cache.delete(module.id);
            this.emit('removed', module);
        }
    }

    public async enable(): Promise<Collection<string, AnyModule>> {
        const enabled: Collection<string, AnyModule> = new Collection();

        for (const [id, module] of this.cache as Iterable<[string, AnyModule]>) {
            this.emit('beforeEnable', module);

            await Promise.resolve(module.onEnable?.({ client: this.client }))
                .then(() => {
                    this.emit('enabled', module);
                    enabled.set(id, module);

                    if (!('module' in module)) return;

                    switch (module.module) {
                        case ModuleType.Command:
                            this.client.commands?.add(module);
                            break;
                        case ModuleType.Event:
                            this.client.events.register(module);
                            break;
                        case ModuleType.Precondition:
                            this.client.preconditions?.add(module);
                            break;
                        default:
                            break;
                    }
                })
                .catch(error => {
                    this.cache.delete(id);
                    this._emitOrThrow('enableError', module, error)
                });
        }

        this.emit('enabledMany', enabled);
        return enabled;
    }

    public async ready(): Promise<Collection<string, AnyModule>> {
        if (!this.client.isReady()) throw new Error(`Client is not ready. Please wait for the client to be ready before calling this method.`);

        const ready: Collection<string, AnyModule> = new Collection();

        for (const [id, module] of this.cache) {
            this.emit('beforeReady', module);

            await Promise.resolve(module.onReady?.({ client: this.client }))
                .then(() => {
                    this.emit('ready', module);
                    ready.set(id, module);
                })
                .catch(error => {
                    this.cache.delete(id);
                    this._emitOrThrow('readyError', module, error);
                });
        }

        this.emit('readyMany', ready);
        return ready;
    }

    public async disable(): Promise<Collection<string, AnyModule>> {
        const disabled: Collection<string, AnyModule> = new Collection();

        for (const [id, module] of this.cache) {
            this.emit('beforeDisable', module);

            await Promise.resolve(module.onDisable?.({ client: this.client }))
                .then(() => {
                    this.emit('disabled', module);
                    disabled.set(id, module);
                })
                .catch(error => {
                    this.cache.delete(id);
                    this._emitOrThrow('disableError', module, error);
                });
        }

        this.emit('disabledMany', disabled);
        return disabled;
    }

    private _emitOrThrow<K extends keyof Pick<ModuleManager.Events, 'enableError' | 'readyError' | 'disableError'>>(event: K, ...args: ModuleManager.Events[K]): boolean {
        if (this.listenerCount(event) > 0) {
            // @ts-expect-error The types are correct.
            return this.emit(event, ...args);
        }

        throw args[1] as Error;
    }
}

export namespace ModuleManager {
    export interface Events {
        added: [module: AnyModule];
        removed: [module: AnyModule];
        beforeEnable: [module: AnyModule];
        enabled: [module: AnyModule];
        enabledMany: [modules: Collection<string, AnyModule>];
        enableError: [module: AnyModule, error: Error];
        beforeReady: [module: AnyModule];
        ready: [module: AnyModule];
        readyMany: [modules: Collection<string, AnyModule>];
        readyError: [module: AnyModule, error: Error];
        beforeDisable: [module: AnyModule];
        disabled: [module: AnyModule];
        disabledMany: [modules: Collection<string, AnyModule>];
        disableError: [module: AnyModule, error: Error];
    }
}
