import type { APIEmbed } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-author-structure}
 */
export function EmbedAuthor(props: EmbedAuthor.Props): APIEmbed {
    return {
        author: {
            name: JSX.useStringify(props.children),
            url: props.url,
            icon_url: props.iconURL
        }
    };
}

export namespace EmbedAuthor {
    export interface Props {
        /**
         * Name of author
         *
         * Length limit: 256 characters
         */
        children?: JSX.SingleOrArray<unknown>;
        /**
         * URL of author
         */
        url?: string;
        /**
         * URL of author icon (only supports http(s) and attachments)
         */
        iconURL?: string;
    }
}
