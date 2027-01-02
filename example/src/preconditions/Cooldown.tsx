import { isJSONEncodable, type ApplicationCommandType } from 'discord.js';
import { PreconditionModule, type Command, type Precondition } from 'reciple';

export class Cooldown extends PreconditionModule {
    public readonly id = 'cooldown';

    public cooldowns: CooldownData[] = [];

    public async onExecute<T extends ApplicationCommandType>({ command, interaction }: Command.ExecuteData<T>): Promise<Precondition.ResultResolvable> {
        const userId = interaction.user.id;
        const commandName = isJSONEncodable(command.data) ? command.data.toJSON().name : command.data.name;

        if (this.isOnCooldown(commandName, userId)) {
            await interaction.reply(`You are on cooldown for the command \`${commandName}\`. Please wait before using it again.`);
            return false;
        }

        const cooldownDuration = 5000; // 5 seconds
        this.setCooldown(commandName, userId, cooldownDuration);
        return true;
    }

    public isOnCooldown(commandName: string, userId: string): boolean {
        const cooldown = this.cooldowns.find(c => c.commandName === commandName && c.userId === userId);
        if (!cooldown) return false;

        return Date.now() < cooldown.endTime;
    }

    public setCooldown(commandName: string, userId: string, duration: number): void {
        const endTime = Date.now() + duration;

        const existingCooldownIndex = this.cooldowns.findIndex(c => c.commandName === commandName && c.userId === userId);

        if (existingCooldownIndex !== -1) {
            this.cooldowns[existingCooldownIndex].endTime = endTime;
        } else {
            this.cooldowns.push({ commandName, userId, endTime });
        }
    }
}

export interface CooldownData {
    commandName: string;
    userId: string;
    endTime: number;
}

export default new Cooldown();
