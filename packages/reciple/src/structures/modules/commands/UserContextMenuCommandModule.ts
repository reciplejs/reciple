import { SlashCommand, type UserContextMenuCommand } from '@reciple/core';
import { Module } from '../Module.js';
import { mix } from 'ts-mixer';
import { ModuleType } from '../../../helpers/constants.js';
import { DiscordSnowflake } from '@sapphire/snowflake';

export interface UserContextMenuCommandModule extends UserContextMenuCommand, Omit<Module, 'module'|'onEnable'|'onReady'|'onDisable'> {
    onEnable?(data: Module.EventData<boolean>): Promise<void>;
    onReady?(data: Module.EventData<true>): Promise<void>;
    onDisable?(data: Module.EventData<boolean>): Promise<void>;
}

@mix(SlashCommand, Module)
export abstract class UserContextMenuCommandModule implements UserContextMenuCommandModule {
    public readonly module: ModuleType.Command = ModuleType.Command;
    public readonly id: string = DiscordSnowflake.generate().toString();
}
