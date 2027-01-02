import { Collection, isJSONEncodable, type ApplicationCommandType, type Client } from 'discord.js';
import EventEmitter from 'node:events';
import { Precondition } from '../Precondition.js';
import type { Command } from '../commands/Command.js';
import { RecipleError } from '../errors/RecipleError.js';

export class PreconditionManager extends EventEmitter<PreconditionManager.Events> {
    public cache: Collection<string, Precondition> = new Collection();
    public readonly client: Client;

    public constructor(client: Client) {
        super();

        this.client = client;
    }

    public add(precondition: Precondition): void {
        this.cache.set(precondition.id, precondition);
        this.emit('added', precondition);
    }

    public remove(precondition: Precondition): void {
        this.cache.delete(precondition.id);
        this.emit('removed', precondition);
    }

    public async execute<T extends ApplicationCommandType>(
        data: Command.ExecuteData<T>,
        preconditions?: Precondition[]
    ): Promise<Record<string, Precondition.ResultData>> {
        const results: Record<string, Precondition.ResultData> = {};

        preconditions ??= this.cache.values().toArray();

        for (const precondition of preconditions) {
            const executeData: Command.ExecuteData<T> = {
                ...data,
                preconditions: results
            };

            try {
                this.emit(
                    'execute',
                    results[precondition.id] = Precondition.resolveResult(
                        await precondition.onExecute(executeData),
                        precondition
                    ),
                    executeData
                );
            } catch (error) {
                throw new RecipleError(RecipleError.Code.CommandPreconditionError(
                    isJSONEncodable(data.command.data) ? data.command.data.toJSON().name : data.command.data.name,
                    precondition,
                    error
                ));
            }
        }

        return results;
    }

    public destroy(): void {
        this.cache.clear();
        this.removeAllListeners();
    }
}

export namespace PreconditionManager {
    export interface Events {
        added: [precondition: Precondition];
        removed: [precondition: Precondition];
        execute: [result: Precondition.ResultData, data: Command.ExecuteData<ApplicationCommandType>];
    }
}
