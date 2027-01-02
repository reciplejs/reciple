import type { APIEmbedField } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-field-structure}
 */
export function EmbedField(props: EmbedField.Props): APIEmbedField {
    return {
        name: props.name,
        value: JSX.useStringify(props.children),
        inline: props.inline
    };
}

export namespace EmbedField {
    export interface Props extends Omit<APIEmbedField, 'value'> {
        /**
         * Value of the field
         *
         * Length limit: 1024 characters
         */
        children?: JSX.SingleOrArray<unknown>;
    }
}
