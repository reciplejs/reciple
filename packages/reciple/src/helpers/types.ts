import type { ClientEvents, RestEvents, ShardingManagerOptions } from 'discord.js';
import type { UserContextMenuCommandModule } from '../structures/modules/commands/UserContextMenuCommandModule.js';
import type { MessageContextMenuCommandModule } from '../structures/modules/commands/MessageContextMenuCommandModule.js';
import type { SlashCommandModule } from '../structures/modules/commands/SlashCommandModule.js';
import type { EventModule } from '../structures/modules/events/EventModule.js';
import type { ClientEventModule } from '../structures/modules/events/ClientEventModule.js';
import type { RESTEventModule } from '../structures/modules/events/RESTEventModule.js';
import type { Module } from '../structures/modules/Module.js';
import type { PreconditionModule } from '../structures/modules/PreconditionModule.js';

export type AnyCommandBuilderMethods =
    |'setCommand'
    |'setCommand'
    |'setCooldown'
    |'addPreconditions'
    |'setPreconditions'
    |'addPostconditions'
    |'setPostconditions'
    |'addDisabledPreconditions'
    |'setDisabledPreconditions'
    |'addDisabledPostconditions'
    |'setDisabledPostconditions'
    |'setExecute';

export type AnyModule =
    |Module
    |AnyCommandModule
    |AnyEventModule
    |PreconditionModule;

export type AnyCommandModule =
    |SlashCommandModule
    |UserContextMenuCommandModule
    |MessageContextMenuCommandModule;

export type AnyEventModule =
    |EventModule
    |ClientEventModule<keyof ClientEvents>
    |RESTEventModule<keyof RestEvents>;

export type ShardingConfig = Omit<ShardingManagerOptions, 'shardArgs'|'token'|'execArgv'>;
