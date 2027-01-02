import { ComponentType, type APIBaseComponent, type APISelectMenuOption, type APIStringSelectComponent } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * A String Select is an interactive component that allows users to select one or more provided options in a message.
 *
 * String Selects can be configured for both single-select and multi-select behavior. When a user finishes making their choice(s) your app receives an interaction.
 *
 * An Action Row can contain only one select menu and cannot contain buttons if it has a select menu.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#string-select}
 */
export function StringSelectMenu(props: StringSelectMenu.Props): APIStringSelectComponent {
    return {
        type: ComponentType.StringSelect,
        custom_id: props.customId,
        options: JSX.useSingleToArray(props.children),
        placeholder: props.placeholder,
        min_values: props.minValues,
        max_values: props.maxValues,
        disabled: props.disabled ?? false,
        required: props.required ?? true,
        id: props.id
    };
}

export namespace StringSelectMenu {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * Specified choices in a select menu; max 25
         */
        children: JSX.SingleOrArray<APISelectMenuOption>;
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
