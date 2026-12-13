import type { MessageContextMenuCommand } from '../structures/commands/MessageContextMenuCommand.js';
import type { SlashCommand } from '../structures/commands/SlashCommand.js';
import type { UserContextMenuCommand } from '../structures/commands/UserContextMenuCommand.js';
import type { CommandManager } from '../structures/managers/CommandManager.js';

export interface Config {
    commandsRegister?: CommandManager.RegisterOptions;
}

export type AnyCommand = SlashCommand|UserContextMenuCommand|MessageContextMenuCommand;
export type AnyCommandData = SlashCommand.Data|UserContextMenuCommand.Data|MessageContextMenuCommand.Data;
export type AnyCommandExecuteData = SlashCommand.ExecuteData|UserContextMenuCommand.ExecuteData|MessageContextMenuCommand.ExecuteData;
export type AnyCommandExecuteErrorData = SlashCommand.ExecuteErrorData|UserContextMenuCommand.ExecuteErrorData|MessageContextMenuCommand.ExecuteErrorData;
