import { UserContextMenuCommandModule, type UserContextMenuCommand } from "reciple";
import { ApplicationCommandType, ButtonStyle, ContextMenuCommandBuilder, InteractionContextType, type BaseMessageOptions } from 'discord.js';
import { ActionRow, Button } from '@reciple/jsx/v1';
import { Embed, EmbedDescription, EmbedImage, EmbedTitle } from '@reciple/jsx/embed';

export class ViewAvatarCommand extends UserContextMenuCommandModule {
    public data = new ContextMenuCommandBuilder()
        .setName('View Avatar')
        .setType(ApplicationCommandType.User)
        .setContexts([InteractionContextType.Guild])
        .toJSON() as any;

    public async onExecute(data: UserContextMenuCommand.ExecuteData) {
        if (!data.interaction.isUserContextMenuCommand()) return;

        const url = data.interaction.targetUser.displayAvatarURL();
        const messageData: BaseMessageOptions = {
            content: url,
            embeds: [
                <Embed color="Blue" timestamp={null}>
                    <EmbedTitle>{data.interaction.targetUser.username}</EmbedTitle>
                    <EmbedDescription>User avatar for {data.interaction.targetUser.toString()}</EmbedDescription>
                    <EmbedImage url={url}/>
                </Embed>
            ],
            components: [
                <ActionRow>
                    <Button url={url} style={ButtonStyle.Link}>Download</Button>
                </ActionRow>
            ]
        };

        await data.interaction.reply(messageData);
    }
}

export default new ViewAvatarCommand();
