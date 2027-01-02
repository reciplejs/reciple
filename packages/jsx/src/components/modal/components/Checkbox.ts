import { ComponentType, type APIBaseComponent, type APICheckboxComponent } from 'discord-api-types/v10';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#checkbox}
 */
export function Checkbox(props: Checkbox.Props): APICheckboxComponent {
    return {
        type: ComponentType.Checkbox,
        custom_id: props.customId,
        default: props.default ?? false,
        id: props.id
    };
}

export namespace Checkbox {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * Id for the checkbox; max 100 characters
         */
        customId: string;
        /**
         * Whether this checkbox is selected by default
         *
         * @defaultValue `false`
         */
        default?: boolean;
    }
}
