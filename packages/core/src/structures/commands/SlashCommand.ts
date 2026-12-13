import type { ApplicationCommandType } from 'discord.js';
import { Command } from './Command.js';

export abstract class SlashCommand extends Command<ApplicationCommandType.ChatInput> {
    public abstract data: SlashCommand.Data;

    public abstract onExecute(data: SlashCommand.ExecuteData): Promise<void>;

    public abstract onAutocomplete(data: SlashCommand.AutocompleteData): Promise<void>;

    public abstract onError?(data: SlashCommand.ExecuteErrorData): Promise<void>;
}

export namespace SlashCommand {
    export type DataResolvable = Command.DataResolvable<ApplicationCommandType.ChatInput>;

    export type Data = Command.DataResolvable<ApplicationCommandType.ChatInput>;

    export interface ExecuteData extends Command.ExecuteData<ApplicationCommandType.ChatInput> {}

    export interface AutocompleteData extends Command.ExecuteData<ApplicationCommandType.ChatInput> {}

    export interface ExecuteErrorData extends Command.ExecuteErrorData<ApplicationCommandType.ChatInput> {}
}
