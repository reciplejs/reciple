import { ComponentType, type APIBaseComponent, type APIMediaGalleryComponent, type APIMediaGalleryItem } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * A Media Gallery is a top-level content component that allows you to display 1-10 media attachments in an organized gallery format. Each item can have optional descriptions and can be marked as spoilers.
 *
 * Media Galleries are only available in messages.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#media-gallery}
 */
export function MediaGallery(props: MediaGallery.Props): APIMediaGalleryComponent {
    return {
        type: ComponentType.MediaGallery,
        items: JSX.useSingleToArray(props.children),
        id: props.id,
    };
}

export namespace MediaGallery {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * 1 to 10 media gallery items
         */
        children: JSX.SingleOrArray<APIMediaGalleryItem>;
    }
}
