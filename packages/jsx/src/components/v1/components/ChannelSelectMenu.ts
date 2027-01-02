import { ComponentType, type APIBaseComponent, type APIChannelSelectComponent, type APISelectMenuDefaultValue, type ChannelType, type SelectMenuDefaultValueType } from 'discord-api-types/v10';

/**
 * A Channel Select is an interactive component that allows users to select one or more channels in a message. Options are automatically populated based on available channels in the server and can be filtered by channel types.
 *
 * Channel Selects can be configured for both single-select and multi-select behavior. When a user finishes making their choice(s) your app receives an interaction.
 *
 * Channel Selects must be placed inside an Action Row and are only available in messages. An Action Row can contain only one select menu and cannot contain buttons if it has a select menu.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#channel-select}
 */
export function ChannelSelectMenu(props: ChannelSelectMenu.Props): APIChannelSelectComponent {
    return {
        type: ComponentType.ChannelSelect,
        custom_id: props.customId,
        channel_types: props.channelTypes,
        placeholder: props.placeholder,
        min_values: props.minValues,
        max_values: props.maxValues,
        disabled: props.disabled ?? false,
        required: props.required ?? true,
        default_values: props.defaultValues,
        id: props.id
    };
}

export namespace ChannelSelectMenu {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * List of channel types to include in the ChannelSelect component
         */
        channelTypes?: ChannelType[];
        /**
         * List of default values for auto-populated select menu components; number of default values must be in the range defined by `min_values` and `max_values`
         */
        defaultValues?: APISelectMenuDefaultValue<SelectMenuDefaultValueType.Channel>[];
        /**
         * A developer-defined identifier for the select menu, 1-100 characters
         */
        customId: string;
        /**
         * Custom placeholder text if nothing is selected, max 150 characters
         */
        placeholder?: string;
        /**
         * The minimum number of items that must be chosen; min 0, max 25
         *
         * @remarks `min_values` must be either omitted or at least `1` if `required` is omitted or `true`.
         * @defaultValue `1`
         */
        minValues?: number;
        /**
         * The maximum number of items that can be chosen; max 25
         *
         * @defaultValue `1`
         */
        maxValues?: number;
        /**
         * Disable the select
         *
         * @remarks Using `disabled` in a modal will result in an error. Modals can not currently have disabled components in them.
         * @defaultValue `false`
         */
        disabled?: boolean;
        /**
         * Whether the component is required to answer in a modal.
         *
         * @defaultValue `true`
         */
        required?: boolean;
    }
}
