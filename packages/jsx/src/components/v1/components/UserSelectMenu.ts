import { ComponentType, type APIBaseComponent, type APISelectMenuDefaultValue, type APIUserSelectComponent, type SelectMenuDefaultValueType } from 'discord-api-types/v10';

/**
 * A User Select is an interactive component that allows users to select one or more users in a message. Options are automatically populated based on the server's available users.
 *
 * User Selects can be configured for both single-select and multi-select behavior. When a user finishes making their choice(s) your app receives an interaction.
 *
 * User Selects must be placed inside an Action Row and are only available in messages. An Action Row can contain only one select menu and cannot contain buttons if it has a select menu.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#user-select}
 */
export function UserSelectMenu(props: UserSelectMenu.Props): APIUserSelectComponent {
    return {
        type: ComponentType.UserSelect,
        custom_id: props.customId,
        placeholder: props.placeholder,
        min_values: props.minValues ?? 1,
        max_values: props.maxValues ?? 1,
        disabled: props.disabled ?? false,
        required: props.required ?? true,
        default_values: props.defaultValues,
        id: props.id
    };
}

export namespace UserSelectMenu {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * List of default values for auto-populated select menu components; number of default values must be in the range defined by `min_values` and `max_values`
         */
        defaultValues?: APISelectMenuDefaultValue<SelectMenuDefaultValueType.User>[];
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
