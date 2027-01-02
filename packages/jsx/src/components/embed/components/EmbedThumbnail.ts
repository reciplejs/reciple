import type { APIEmbed, APIEmbedImage } from 'discord-api-types/v10';

/**
 * Thumbnail information
 *
 * @jsx
 * @see {@link https://docs.discord.com/developers/resources/message#embed-object-embed-image-structure}
 */
export function EmbedThumbnail(props: EmbedThumbnail.Props): APIEmbed {
    return {
        thumbnail: {
            url: props.url
        }
    };
}

export namespace EmbedThumbnail {
    export interface Props extends Pick<APIEmbedImage, 'url'> {}
}
