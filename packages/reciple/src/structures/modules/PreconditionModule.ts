import { Precondition } from '@reciple/core';
import { Module } from './Module.js';
import { mix } from 'ts-mixer';
import { ModuleType } from '../../helpers/constants.js';

export interface PreconditionModule extends Precondition, Omit<Module, 'module'|'onEnable'|'onReady'|'onDisable'> {
    onEnable?(data: Module.EventData<boolean>): Promise<void>;
    onReady?(data: Module.EventData<true>): Promise<void>;
    onDisable?(data: Module.EventData<boolean>): Promise<void>;
}

@mix(Precondition, Module)
export abstract class PreconditionModule {
    public readonly module: ModuleType.Precondition = ModuleType.Precondition;

    public abstract readonly id: string;
}
