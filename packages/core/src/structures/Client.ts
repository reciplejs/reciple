import type { Config } from '../helpers/types.js';
import { CommandManager } from './managers/CommandManager.js';
import { Client as DiscordClient, type ClientOptions, type If, type Interaction } from 'discord.js';
import { PreconditionManager } from './managers/PreconditionManager.js';

export interface Client<Ready extends boolean = boolean> extends DiscordClient<Ready> {
    isReady(): this is Client<true>;
}

export class Client<Ready extends boolean = boolean> extends DiscordClient<Ready> {
    private _commands: CommandManager|null = null;
    private _preconditions: PreconditionManager|null = null;

    private _onBeforeLogin?: (client: this) => Promise<void>;
    private _onBeforeDestroy?: (client: this) => Promise<void>;

    public readonly config: Config;

    get commands() {
        return this._commands as If<Ready, CommandManager>;
    }

    get preconditions() {
        return this._preconditions as If<Ready, PreconditionManager>;
    }

    public constructor(options: Client.Options) {
        super(options);

        this.config = options.config ?? {};

        this._executeCommand = this._executeCommand.bind(this);
    }

    public async login(token?: string): Promise<string> {
        this._commands = new CommandManager(this as unknown as Client<boolean>);
        this._preconditions = new PreconditionManager(this as unknown as Client<boolean>);

        await this._onBeforeLogin?.(this);

        this.setMaxListeners(this.getMaxListeners() + 1);
        this.on('interactionCreate', this._executeCommand);

        this.once('clientReady', async () => {
            this.setMaxListeners(this.getMaxListeners() - 1);
        });

        return super.login(token);
    }

    public async destroy(): Promise<void> {
        await this._onBeforeDestroy?.(this);

        this._commands?.destroy();
        this._preconditions?.destroy();

        this._commands = null;
        this._preconditions = null;

        this.removeListener('interactionCreate', this._executeCommand);
        this.setMaxListeners(this.getMaxListeners() - 1);

        return super.destroy();
    }

    private async _executeCommand(interaction: Interaction): Promise<void> {
        if (!interaction.isCommand() || !this.isReady()) return;

        const command = this._commands?.cache.get(interaction.commandName);
        if (!command) return;

        await this._commands
            ?.execute(command, interaction)
            .catch((error) => {
                if (!this._commands?.listenerCount('executeError')) {
                    throw error;
                }

                this._commands?.emit('executeError', {
                    client: this,
                    command,
                    interaction,
                    preconditions: {},
                    error
                });
            });
    }

    public toJSON(): unknown {
        return {
            commands: this._commands?.cache.toJSON(),
            preconditions: this._preconditions?.cache.toJSON(),
            config: this.config,
            options: this.options
        };
    }
}

export namespace Client {
    export interface Options extends ClientOptions {
        config?: Config;
    }
}
