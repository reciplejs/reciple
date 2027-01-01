import { ApplicationCommandType, type CacheType, type ChatInputCommandInteraction, type JSONEncodable, type MessageContextMenuCommandInteraction, type PrimaryEntryPointCommandInteraction, type RESTPostAPIApplicationCommandsJSONBody, type UserContextMenuCommandInteraction } from 'discord.js';
import type { Client } from '../Client.js';
import type { Precondition } from '../Precondition.js';

export abstract class Command<T extends ApplicationCommandType = ApplicationCommandType.ChatInput> {
    public abstract type: T;
    public abstract data: Command.DataResolvable<T>;

    public abstract onExecute(data: Command.ExecuteData<T>): Promise<void>;

    public onError?(data: Command.ExecuteErrorData<T>): Promise<void>;
    public onCancel?(data: Command.ExecuteData<T>): Promise<void>;
}

export namespace Command {
    export type DataResolvable<T extends ApplicationCommandType = ApplicationCommandType.ChatInput> =
        | Data<T>
        | JSONEncodable<Data<T>>;

    export type Data<T extends ApplicationCommandType = ApplicationCommandType.ChatInput> =
        RESTPostAPIApplicationCommandsJSONBody & { type?: T };

    export type Interaction<T extends ApplicationCommandType = ApplicationCommandType.ChatInput, Cached extends CacheType = CacheType> =
        (
            |ChatInputCommandInteraction<Cached>
            |UserContextMenuCommandInteraction<Cached>
            |MessageContextMenuCommandInteraction<Cached>
            |PrimaryEntryPointCommandInteraction<Cached>
        ) & { commandType: T };

    export interface ExecuteData<T extends ApplicationCommandType = ApplicationCommandType.ChatInput> {
        interaction: Interaction<T>;
        command: Command<T>;
        client: Client<true>;
        preconditions: Record<string, Precondition.ResultData>;
    }

    export interface ExecuteErrorData<T extends ApplicationCommandType = ApplicationCommandType.ChatInput> extends ExecuteData<T> {
        error: unknown;
    }
}
