import { ApplicationCommandType } from 'discord.js';
import { Command } from './Command.js';

export abstract class MessageContextMenuCommand extends Command<ApplicationCommandType.Message> {
    public type: ApplicationCommandType.Message = ApplicationCommandType.Message;

    public abstract data: MessageContextMenuCommand.DataResolvable;

    public abstract onExecute(data: MessageContextMenuCommand.ExecuteData): Promise<void>;

    public onError?(data: MessageContextMenuCommand.ExecuteErrorData): Promise<void>;
}

export namespace MessageContextMenuCommand {
    export type DataResolvable = Command.DataResolvable<ApplicationCommandType.Message>;

    export type Data = Command.DataResolvable<ApplicationCommandType.Message>;

    export interface ExecuteData extends Command.ExecuteData<ApplicationCommandType.Message> {}

    export interface ExecuteErrorData extends Command.ExecuteErrorData<ApplicationCommandType.Message> {}
}
