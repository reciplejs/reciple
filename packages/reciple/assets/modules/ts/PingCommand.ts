import { ApplicationIntegrationType } from 'discord.js';
import { SlashCommandBuilder, SlashCommandModule, type SlashCommand } from 'reciple';

export class PingCommand extends SlashCommandModule {
    public data = new SlashCommandBuilder()
        .setName('ping')
        .setIntegrationTypes(
            ApplicationIntegrationType.GuildInstall,
            ApplicationIntegrationType.UserInstall
        )
        .setDescription('Replies with Pong!')
        .toJSON();

    public async onExecute({ interaction }: SlashCommand.ExecuteData): Promise<void> {
        await interaction.reply('Pong!');
    }
}

export default new PingCommand();
