import type { APIMediaGalleryItem } from 'discord-api-types/v10';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#media-gallery-media-gallery-item-structure}
 */
export function MediaGalleryItem(props: MediaGalleryItem.Props): APIMediaGalleryItem {
    return {
        media: { url: props.media },
        description: props.description,
        spoiler: props.spoiler,
    };
}

export namespace MediaGalleryItem {
    export interface Props extends Omit<APIMediaGalleryItem, 'media'> {
        /**
         * A url or attachment
         */
        media: string;
    };
}
