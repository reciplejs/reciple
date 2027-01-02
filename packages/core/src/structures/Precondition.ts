import type { ApplicationCommandType } from 'discord.js';
import type { Command } from './commands/Command.js';

export abstract class Precondition {
    public abstract id: string;

    public abstract onExecute<T extends ApplicationCommandType>(data: Command.ExecuteData<T>): Promise<Precondition.ResultResolvable>;

    public static resolveResult(result: Precondition.ResultResolvable, precondition: Precondition): Precondition.ResultData {
        if (typeof result === 'boolean') {
            return { precondition, success: result };
        }

        if (typeof result === 'string') {
            return { precondition, success: false, message: result };
        }

        if (result === undefined) {
            return { precondition, success: true };
        }

        return result;
    }
}

export namespace Precondition {
    export type ResultResolvable<T = unknown> = ResultData<T>|boolean|string|void;

    export interface ResultData<T = unknown> {
        precondition: Precondition;
        success: boolean;
        message?: string;
        data?: T;
    }
}
