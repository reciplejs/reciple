import { ComponentType, type APIBaseComponent, type APIFileUploadComponent, type FileUploadType } from 'discord-api-types/v10';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#file-upload}
 */
export function FileUpload(props: FileUpload.Props): APIFileUploadComponent  {
    return {
        type: ComponentType.FileUpload,
        custom_id: props.customId,
        file_types: props.fileTypes,
        min_values: props.minValues,
        max_values: props.maxValues,
        required: props.required ?? true,
        id: props.id
    };
}

export namespace FileUpload {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * Id for the file upload; max 100 characters
         */
        customId: string;
        /**
         * Minimum number of items that must be uploaded (defaults to 1); min 0, max 10
         */
        minValues?: number;
        /**
         * Maximum number of items that can be uploaded (defaults to 1); max 10
         */
        maxValues?: number;
        /**
         * Allowed file types that can be uploaded; max 10
         *
         * If only dot-prefixed extensions are specified, you must also include `.jpg` for image uploads
         * and both `.mp4` and `.mov` for video uploads because of mobile platform limitations.
         *
         * @see {@link https://docs.discord.com/developers/reference#file-type-filtering}
         */
        fileTypes?: FileUploadType[];
        /**
         * Whether the file upload requires files to be uploaded before submitting the modal
         *
         * @defaultValue `true`
         */
        required?: boolean;
    }
}

