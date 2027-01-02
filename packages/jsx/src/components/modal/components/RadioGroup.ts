import { ComponentType, type APIBaseComponent, type APIRadioGroupComponent, type APIRadioGroupOption } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#radio-group}
 */
export function RadioGroup(props: RadioGroup.Props): APIRadioGroupComponent {
    return {
        type: ComponentType.RadioGroup,
        custom_id: props.customId,
        options: JSX.useSingleToArray(props.children),
        required: props.required ?? true,
        id: props.id
    };
}

export namespace RadioGroup {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * Id for the radio group; max 100 characters
         */
        customId: string;
        /**
         * 2-10 radio group options within the radio group component
         */
        children: JSX.SingleOrArray<APIRadioGroupOption>;
        /**
         * Whether the radio group requires selection before submitting the modal
         *
         * @defaultValue `true`
         */
        required?: boolean;
    }
}
