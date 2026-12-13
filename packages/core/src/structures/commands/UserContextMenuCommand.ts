import type { ApplicationCommandType } from 'discord.js';
import { Command } from './Command.js';

export abstract class UserContextMenuCommand extends Command<ApplicationCommandType.User> {
    public abstract data: UserContextMenuCommand.Data;

    public abstract onExecute(data: UserContextMenuCommand.ExecuteData): Promise<void>;

    public abstract onError?(data: UserContextMenuCommand.ExecuteErrorData): Promise<void>;
}

export namespace UserContextMenuCommand {
    export type DataResolvable = Command.DataResolvable<ApplicationCommandType.User>;

    export type Data = Command.DataResolvable<ApplicationCommandType.User>;

    export interface ExecuteData extends Command.ExecuteData<ApplicationCommandType.User> {}

    export interface ExecuteErrorData extends Command.ExecuteErrorData<ApplicationCommandType.User> {}
}
