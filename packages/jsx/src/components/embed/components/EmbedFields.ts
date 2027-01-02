import type { APIEmbed, APIEmbedField } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * Fields information
 *
 * Length limit: 25 field objects
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-field-structure}
 */
export function EmbedFields(props: EmbedFields.Props): APIEmbed {
    return {
        fields: JSX
            .useSingleToArray(props.children)
            .filter(d => !!d)
    };
}

export namespace EmbedFields {
    export interface Props {
        children?: JSX.SingleOrArray<APIEmbedField>;
    };
}
