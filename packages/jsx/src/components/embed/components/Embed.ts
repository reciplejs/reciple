import type { APIEmbed } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';
import type { ColorResolvable } from '../../../helpers/types.js';
import { resolveColor } from '../../../helpers/utils.js';

/**
 * Length limit: 6000 characters
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-structure}
 */
export function Embed(props: Embed.Props): APIEmbed {
    const data: APIEmbed = {};

    if (props.url !== undefined) {
        data.url = props.url;
    }

    if (props.color !== undefined) {
        data.color = resolveColor(props.color);
    }

    if (props.timestamp !== undefined) {
        data.timestamp = props.timestamp ? new Date(props.timestamp).toISOString() : undefined;
    }

    if (props.children !== undefined) {
        const children = JSX.useSingleToArray(props.children);

        for (const child of children) {
            Object.assign(data, child);
        }
    }

    return data;
}

export namespace Embed {
    export interface Props extends Pick<APIEmbed, 'url'> {
        children?: JSX.SingleOrArray<Partial<APIEmbed>>;
        /**
         * Color code of the embed
         */
        color?: ColorResolvable;
        /**
         * Timestamp of embed content
         */
        timestamp?: Date|number|string|null;
    }
}
