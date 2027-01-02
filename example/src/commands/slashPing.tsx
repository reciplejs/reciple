import { SlashCommand, SlashCommandModule } from "reciple";
import { ButtonStyle, inlineCode, InteractionContextType, SlashCommandBuilder } from 'discord.js';
import { ActionRow, Button, Embed, EmbedAuthor, EmbedDescription } from '@reciple/jsx';
import { InteractionListenerBuilder, InteractionListenerType } from '@reciple/modules';

export class SlashPingCommand extends SlashCommandModule {
    public data = new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Pong!')
        .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel)
        .toJSON();

    public interactions = [
        new InteractionListenerBuilder()
            .setType(InteractionListenerType.Button)
            .setFilter(interaction => interaction.customId === 'refresh-ping')
            .setExecute(async interaction => {
                await interaction.deferUpdate();
                await interaction.message.edit(this.createPingMessage(false));
            })
    ];

    public async onExecute(data: SlashCommand.ExecuteData) {
        await data.interaction.reply(this.createPingMessage(false));
    }

    public createPingMessage(disabled: boolean) {
        return {
            embeds: [
                <Embed color="Blue" timestamp={null}>
                    <EmbedAuthor>
                        🏓 Pong
                    </EmbedAuthor>
                    <EmbedDescription>
                        {inlineCode(`${this.client.ws.ping}ms`)}
                    </EmbedDescription>
                </Embed>
            ],
            components: [
                <ActionRow>
                    <Button style={ButtonStyle.Primary} customId='refresh-ping' disabled={disabled}>
                        Refresh
                    </Button>
                </ActionRow>
            ]
        }
    }
}

export default new SlashPingCommand();
