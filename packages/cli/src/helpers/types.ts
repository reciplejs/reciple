import type { BaseModule } from '../structures/modules/BaseModule.js';
import type { ContextMenuCommandModule } from '../structures/modules/commands/ContextMenuCommandModule.js';
import type { EventModule } from '../structures/modules/events/EventModule.js';
import type { MessageCommandModule } from '../structures/modules/commands/MessageCommandModule.js';
import type { PostconditionModule } from '../structures/modules/PostconditionModule.js';
import type { PreconditionModule } from '../structures/modules/PreconditionModule.js';
import type { SlashCommandModule } from '../structures/modules/commands/SlashCommandModule.js';
import type { CommandType } from '@reciple/core';
import type { UserConfig } from 'tsdown';
import type { ShardingManagerOptions } from 'discord.js';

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
    |BaseModule
    |AnyCommandModule
    |PreconditionModule
    |PostconditionModule
    |EventModule;

export type AnyModuleData =
    |BaseModule.Data
    |AnyCommandModuleData
    |PreconditionModule.Data
    |PostconditionModule.Data
    |EventModule.Data;

export type AnyCommandModule<T extends CommandType = CommandType> = T extends CommandType.Message
    ? MessageCommandModule
    : T extends CommandType.Slash
        ? SlashCommandModule
        : T extends CommandType.ContextMenu
            ? ContextMenuCommandModule
            : MessageCommandModule|SlashCommandModule|ContextMenuCommandModule;

export type AnyCommandModuleData<T extends CommandType = CommandType> = T extends CommandType.Message
    ? MessageCommandModule.Data
    : T extends CommandType.Slash
        ? SlashCommandModule.Data
        : T extends CommandType.ContextMenu
            ? ContextMenuCommandModule.Data
            : MessageCommandModule.Data|SlashCommandModule.Data|ContextMenuCommandModule.Data;

export type BuildConfig = Omit<UserConfig,
    |'watch'
    |'css'
    |'cwd'
    |'env'
    |'envFile'
    |'envPrefix'
    |'exe'
    |'exports'
    |'ignoreWatch'
    |'skipNodeModulesBundle'
    |'platform'
    |'format'
    |'unbundle'
    |'bundle'
    |'skipNodeModulesBundle'
    |'noExternal'
    |'cjsDefault'
    |'workspace'
    |'customLogger'
    |'logLevel'
    |'deps'
    |'workspace'>;

export type ShardingConfig = Omit<ShardingManagerOptions, 'shardArgs'|'token'|'execArgv'>;
