import type { Client } from '@reciple/core';
import { DiscordSnowflake } from '@sapphire/snowflake';
import { hasMixin } from 'ts-mixer';
import type { AnyModule } from '../../helpers/types.js';
import { useClient } from '../../helpers/hooks.js';
import { ModuleType } from '../../helpers/constants.js';

const moduleFilepathSymbol: unique symbol = Symbol('filepath');

export abstract class Module {
    public static readonly filepathSymbol: symbol = moduleFilepathSymbol;

    private readonly [moduleFilepathSymbol]?: string;

    public readonly module: ModuleType.Base = ModuleType.Base;
    public readonly id: string = DiscordSnowflake.generate().toString();

    public client: Client = useClient();

    public onEnable?(data: Module.EventData<boolean>): Promise<void>;
    public onReady?(data: Module.EventData<true>): Promise<void>;
    public onDisable?(data: Module.EventData<boolean>): Promise<void>;

    public static isModule(data: unknown): data is AnyModule {
        return hasMixin(data, Module);
    }

    public static getFilepath(module: AnyModule): string {
        return (module as Module)[moduleFilepathSymbol] ?? '';
    }
}

export namespace Module {
    export interface EventData<Ready extends boolean = boolean> {
        client: Client<Ready>;
    }
}
