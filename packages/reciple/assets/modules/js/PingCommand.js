import { ApplicationIntegrationType } from 'discord.js';
import { SlashCommandBuilder, SlashCommandModule } from 'reciple';

export class PingCommand extends SlashCommandModule {
    data = new SlashCommandBuilder()
        .setName('ping')
        .setIntegrationTypes(
            ApplicationIntegrationType.GuildInstall,
            ApplicationIntegrationType.UserInstall
        )
        .setDescription('Replies with Pong!')
        .toJSON();

    /**
     * @param {import('reciple').SlashCommand.ExecuteData} param0 
     */
    async onExecute({ interaction }) {
        await interaction.reply('Pong!');
    }
}

export default new PingCommand();
