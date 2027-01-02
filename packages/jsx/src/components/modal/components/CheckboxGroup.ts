import { ComponentType, type APIBaseComponent, type APICheckboxGroupComponent, type APICheckboxGroupOption } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#checkbox-group}
 */
export function CheckboxGroup(props: CheckboxGroup.Props): APICheckboxGroupComponent {
    return {
        type: ComponentType.CheckboxGroup,
        custom_id: props.customId,
        options: JSX.useSingleToArray(props.children),
        min_values: props.minValues,
        max_values: props.maxValues,
        required: props.required ?? true,
        id: props.id
    };
}

export namespace CheckboxGroup {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * Checkbox group option within the component; max 10
         */
        children: JSX.SingleOrArray<APICheckboxGroupOption>;
        /**
         * Id for the checkbox group; max 100 characters
         */
        customId: string;
        /**
         * Minimum number of checkbox that can be selected; min 0, max 10
         *
         * @defaultValue `1`
         */
        minValues?: number;
        /**
         * Maximum number of checkbox that can be selected; min 1, max 10
         *
         * @defaultValue {@link APICheckboxGroupComponent.options} length
         */
        maxValues?: number;
        /**
         * Whether selecting within the group is required before submitting the modal
         *
         * @defaultValue `true`
         */
        required?: boolean;
    }
}
