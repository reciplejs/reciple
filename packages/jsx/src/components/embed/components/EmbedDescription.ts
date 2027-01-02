import type { APIEmbed } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';


/**
 * Description of embed
 *
 * Length limit: 4096 characters
 *
 * @jsx
 */
export function EmbedDescription(props: EmbedDescription.Props): APIEmbed {
    return {
        description: JSX.useStringify(props.children)
    };
}

export namespace EmbedDescription {
    export interface Props {
        children?: JSX.SingleOrArray<unknown>;
    };
}
