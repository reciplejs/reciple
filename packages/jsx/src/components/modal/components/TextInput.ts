import { ComponentType, type APIBaseComponent, type APITextInputComponent, type TextInputStyle } from 'discord-api-types/v10';

/**
 * Text input is an interactive component that allows users to enter free-form text responses in modals. It supports both short, single-line inputs and longer, multi-line paragraph inputs.
 *
 * Text inputs can only be used within modals.
 *
 * When defining a text input component, you can set attributes to customize the behavior and appearance of it. However, not all attributes will be returned in the text input interaction payload.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#text-input}
 */
export function TextInput(props: TextInput.Props): APITextInputComponent {
    return {
        type: ComponentType.TextInput,
        custom_id: props.customId,
        style: props.style,
        label: props.label,
        placeholder: props.placeholder,
        value: props.value,
        min_length: props.minLength,
        max_length: props.maxLength,
        required: props.required
    };
}

export namespace TextInput {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
        * One of text input styles
        */
        style: TextInputStyle;
        /**
         * The custom id for the text input
         */
        customId: string;
        /**
         * Text that appears on top of the text input field, max 45 characters.
         *
         * @remarks Cannot be used in a label component.
         * @deprecated Use {@link APILabelComponent.label} and {@link APILabelComponent.description} instead
         */
        label?: string;
        /**
         * Custom placeholder text if the input is empty; max 100 characters
         */
        placeholder?: string;
        /**
         * The pre-filled text in the text input; max 4000 characters
         */
        value?: string;
        /**
         * Minimal length of text input; min 0, max 4000
         */
        minLength?: number;
        /**
         * Maximal length of text input; min 1, max 4000
         */
        maxLength?: number;
        /**
         * Whether this text input is required
         */
        required?: boolean;
    }
}
