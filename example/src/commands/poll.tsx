import { Label, Modal, Poll, PollAnswer, PollAnswers, PollQuestionMedia, TextInput } from '@reciple/jsx';
import { InteractionListenerBuilder, InteractionListenerType } from '@reciple/modules';
import { SlashCommandBuilder, TextInputStyle, type ModalSubmitInteraction } from 'discord.js';
import { SlashCommandModule, type SlashCommand } from 'reciple';

export class PollCommand extends SlashCommandModule {
    public data = new SlashCommandBuilder()
        .setName('poll')
        .setDescription('Create a poll');

    public interactions = [
        new InteractionListenerBuilder()
            .setType(InteractionListenerType.ModalSubmit)
            .setFilter(interaction => interaction.customId === 'poll')
            .setExecute(async interaction => this.onModalSubmit(interaction))
    ];

    public async onExecute({ interaction }: SlashCommand.ExecuteData): Promise<void> {
        await interaction.showModal(
            <Modal customId='poll' title='Create Poll'>
                <Label label='Question'>
                    <TextInput
                        customId='question'
                        required={true}
                        style={TextInputStyle.Paragraph}
                    />
                </Label>
                <Label label='Answers (separate with new lines)'>
                    <TextInput
                        customId='answers'
                        required={true}
                        style={TextInputStyle.Paragraph}
                    />
                </Label>
            </Modal>
        );
    }

    public async onModalSubmit(interaction: ModalSubmitInteraction): Promise<void> {
        const question = interaction.fields.getTextInputValue('question');
        const answers = interaction.fields.getTextInputValue('answers').split('\n').filter(Boolean);

        if (!interaction.channel?.isSendable()) {
            await interaction.reply({
                content: 'Cannot send poll in this channel.',
                ephemeral: true
            });
            return;
        }

        await interaction.reply({
            content: `Poll created!\nQuestion: ${question}\nAnswers: ${answers.join(', ')}`,
            ephemeral: true
        });

        await interaction.channel.send({
            poll: <Poll>
                <PollQuestionMedia>
                    {question}
                </PollQuestionMedia>
                <PollAnswers>
                    {answers.map(answer => <PollAnswer>{answer}</PollAnswer>)}
                </PollAnswers>
            </Poll>
        });
    }
}

export default new PollCommand();
