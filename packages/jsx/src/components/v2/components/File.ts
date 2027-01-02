import { ComponentType, type APIFileComponent } from 'discord-api-types/v10';

/**
 * A File is a top-level component that allows you to display an uploaded file as an attachment to the message and reference it in the component.
 *
 * Each file component can only display 1 attached file, but you can upload multiple files and add them to different file components within your payload.
 *
 * Files are only available in messages.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#file}
 */
export function File(props: File.Props): APIFileComponent {
    return {
        type: ComponentType.File,
        file: { url: props.file },
        spoiler: props.spoiler,
        id: props.id
    };
}

export namespace File {
    export interface Props extends Omit<APIFileComponent, 'type'|'size'|'name'|'file'> {
        /**
         * A url or attachment
         */
        file: string;
    }
}
