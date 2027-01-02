import type { APICheckboxGroupOption } from 'discord-api-types/v10';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#checkbox-group-option-structure}
 */
export function CheckboxGroupOption(props: CheckboxGroupOption.Props): APICheckboxGroupOption {
    return {
        label: props.label,
        value: props.value,
        description: props.description,
        default: props.default
    };
}

export namespace CheckboxGroupOption {
    export interface Props extends APICheckboxGroupOption {}
}
