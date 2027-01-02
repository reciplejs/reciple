import type { EmbedData } from 'discord.js';
import { JSX } from '../../../structures/JSX.js';

/**
 * Title of embed
 *
 * Length limit: 256 characters
 *
 * @jsx
 */
export function EmbedTitle(props: EmbedTitle.Props): EmbedData {
    return {
        title: JSX.useStringify(props.children)
    };
}

export namespace EmbedTitle {
    export interface Props {
        children?: JSX.SingleOrArray<unknown>;
    };
}
