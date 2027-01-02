import type { APISelectMenuOption } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#string-select-select-option-structure}
 */
export function StringSelectMenuOption(props: StringSelectMenuOption.Props): APISelectMenuOption {
    return {
        label: JSX.useStringify(props.children),
        value: props.value,
        description: props.description,
        emoji: props.emoji,
        default: props.default
    }
}

export namespace StringSelectMenuOption {
    export interface Props extends Omit<APISelectMenuOption, 'label'> {
        /**
         * The user-facing name of the option (max 100 chars)
         */
        children: JSX.SingleOrArray<unknown>;
    }
}
