import { SlashCommand, type MessageContextMenuCommand } from '@reciple/core';
import { Module } from '../Module.js';
import { mix } from 'ts-mixer';
import { ModuleType } from '../../../helpers/constants.js';
import { DiscordSnowflake } from '@sapphire/snowflake';

export interface MessageContextMenuCommandModule extends MessageContextMenuCommand, Omit<Module, 'module'|'onEnable'|'onReady'|'onDisable'> {
    onEnable?(data: Module.EventData<boolean>): Promise<void>;
    onReady?(data: Module.EventData<true>): Promise<void>;
    onDisable?(data: Module.EventData<boolean>): Promise<void>;
}

@mix(SlashCommand, Module)
export abstract class MessageContextMenuCommandModule implements MessageContextMenuCommandModule {
    public readonly module: ModuleType.Command = ModuleType.Command;
    public readonly id: string = DiscordSnowflake.generate().toString();
}
