import type { APIEmbed } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * Footer information
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-footer-structure}
 */
export function EmbedFooter(props: EmbedFooter.Props): APIEmbed {
    return {
        footer: {
            text: JSX.useStringify(props.children),
            icon_url: props.iconURL
        }
    }
}

export namespace EmbedFooter {
    export interface Props {
        /**
         * Footer text
         *
         * Length limit: 2048 characters
         */
        children?: JSX.SingleOrArray<unknown>;
        /**
         * URL of footer icon (only supports http(s) and attachments)
         */
        iconURL?: string;
    }
}
