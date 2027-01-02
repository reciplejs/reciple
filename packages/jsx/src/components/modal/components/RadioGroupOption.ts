import type { APIRadioGroupOption } from 'discord-api-types/v10';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#radio-group-option-structure}
 */
export function RadioGroupOption(props: RadioGroupOption.Props): APIRadioGroupOption {
    return {
        label: props.label,
        value: props.value,
        description: props.description,
        default: props.default
    };
}

export namespace RadioGroupOption {
    export interface Props extends APIRadioGroupOption {}
}
