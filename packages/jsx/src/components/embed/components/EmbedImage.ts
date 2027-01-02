import type { APIEmbed, APIEmbedImage } from 'discord-api-types/v10';

/**
 * Image information
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/resources/message#embed-object-embed-image-structure}
 */
export function EmbedImage(props: EmbedImage.Props): APIEmbed {
    return {
        image: {
            url: props.url
        }
    };
}

export namespace EmbedImage {
    export interface Props extends Pick<APIEmbedImage, 'url'> {}
}
