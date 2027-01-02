import { ComponentType, type APIThumbnailComponent } from 'discord-api-types/v10';

/**
 * A Thumbnail is a content component that is a small image only usable as an accessory in a section. The preview comes from an url or attachment through the unfurled media item structure.
 *
 * Thumbnails are only available in messages as an accessory in a section.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#thumbnail}
 */
export function Thumbnail(props: Thumbnail.Props): APIThumbnailComponent {
    return {
        type: ComponentType.Thumbnail,
        media: { url: props.media },
        description: props.description,
        spoiler: props.spoiler,
        id: props.id
    }
}

export namespace Thumbnail {
    export interface Props extends Omit<APIThumbnailComponent, 'type'|'media'> {
        /**
         * A url or attachment
         */
        media: string;
    }
}
