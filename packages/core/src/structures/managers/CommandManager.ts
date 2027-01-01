import { Collection, isJSONEncodable, REST, Routes, type ApplicationCommand, type ApplicationCommandType, type GuildResolvable } from 'discord.js';
import type { Command } from '../commands/Command.js';
import EventEmitter from 'node:events';
import type { Client } from '../Client.js';
import { RecipleError } from '../errors/RecipleError.js';
import type { AnyCommand } from '../../helpers/types.js';
import { atob } from 'node:buffer';
import type { Precondition } from '../Precondition.js';

export class CommandManager extends EventEmitter<CommandManager.Events> {
    public cache: Collection<string, Command<ApplicationCommandType>> = new Collection();
    public readonly client: Client;

    public constructor(client: Client) {
        super();

        this.client = client;
    }

    public add<T extends ApplicationCommandType>(command: Command<T>): void {
        this.cache.set(
            isJSONEncodable(command.data) ? command.data.toJSON().name : command.data.name,
            command
        );

        this.emit('added', command);
    }

    public remove<T extends ApplicationCommandType>(command: Command<T>): void {
        this.cache.delete(
            isJSONEncodable(command.data) ? command.data.toJSON().name : command.data.name
        );

        this.emit('removed', command);
    }

    public async register(options?: CommandManager.RegisterOptions): Promise<CommandManager.RegisterData> {
        const commands = this.cache.map((command) => isJSONEncodable(command.data) ? command.data.toJSON() : command.data);

        const data: CommandManager.RegisterData = {
            global: new Collection(),
            guilds: new Collection()
        };

        if (!this.client.isReady()) {
            throw new RecipleError(RecipleError.Code.ClientNotReady());
        }

        if (!options?.allowEmpty && !commands.length) {
            throw new RecipleError(RecipleError.Code.CommandsRegisterError("No commands to register."));
        }

        if (options?.global) {
            const registeredGlobal = await this.client.application.commands.set(commands);

            data.global = registeredGlobal;
            this.emit('registeredGlobal', registeredGlobal);
        }

        if (options?.guilds) {
            for (const guildId of options.guilds) {
                const registeredGuild = await this.client.application.commands.set(commands, guildId);

                data.guilds.set(guildId, registeredGuild);
                this.emit('registeredGuild', registeredGuild, guildId);
            }
        }

        return data;
    }

    public async execute<T extends ApplicationCommandType>(
        command: Command<T>,
        interaction: Command.Interaction<T>,
        preconditions?: Precondition[]
    ): Promise<void> {
        if (!this.client.isReady()) {
            throw new RecipleError(RecipleError.Code.ClientNotReady());
        }

        const data: Command.ExecuteData<T> = {
            interaction,
            command,
            client: this.client,
            preconditions: {}
        };

        try {
            data.preconditions = await this.client.preconditions.execute(data, preconditions);

            if (Object.values(data.preconditions).some((result) => !result.success)) {
                if (typeof command.onCancel == 'function') {
                    await command.onCancel(data);
                }

                this.emit('executeCancel', data);
                return;
            }

            await command.onExecute(data);
        } catch (error) {
            if (typeof command.onError !== 'function') {
                throw new RecipleError(RecipleError.Code.CommandExecuteError(
                    isJSONEncodable(command.data) ? command.data.toJSON().name : command.data.name,
                    error
                ));
            }

            try {
                await command.onError({ ...data, error });
            } catch (error) {
                throw new RecipleError(RecipleError.Code.CommandExecuteError(
                    isJSONEncodable(command.data) ? command.data.toJSON().name : command.data.name,
                    error
                ));
            }
        }

        this.emit('execute', data);
    }

    public destroy(): void {
        this.cache.clear();
        this.removeAllListeners();
    }

    public static async register(options: CommandManager.RegisterOptions & { token: string; commands: AnyCommand[]; }): Promise<void> {
        const commands = options.commands.map((command) => isJSONEncodable(command.data) ? command.data.toJSON() : command.data);
        const rest = new REST().setToken(options.token);
        const clientId = atob(options.token.split('.')[0]);


        if (!options?.allowEmpty && !commands.length) {
            throw new RecipleError(RecipleError.Code.CommandsRegisterError("No commands to register."));
        }

        if (options?.global) {
            await rest.put(Routes.applicationCommands(clientId), { body: commands });
        }

        if (options?.guilds) {
            for (const guildId of options.guilds) {
                await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
            }
        }
    }
}

export namespace CommandManager {
    export interface Events {
        added: [command: Command<ApplicationCommandType>];
        removed: [command: Command<ApplicationCommandType>];
        registeredGlobal: [commands: Collection<string, ApplicationCommand<{ guild: GuildResolvable; }>>];
        registeredGuild: [commands: Collection<string, ApplicationCommand<{}>>, guildId: string];
        executeError: [data: Command.ExecuteErrorData<ApplicationCommandType>];
        executeCancel: [data: Command.ExecuteData<ApplicationCommandType>];
        execute: [data: Command.ExecuteData<ApplicationCommandType>];
    }

    export interface RegisterOptions {
        allowEmpty?: boolean;
        guilds?: string[];
        global?: boolean;
    }

    export interface RegisterData {
        global: Collection<string, ApplicationCommand<{ guild: GuildResolvable; }>>;
        guilds: Collection<string, Collection<string, ApplicationCommand<{}>>>;
    }
}
