import { ComponentType, type APIComponentInLabel, type APILabelComponent } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * A Label is a top-level layout component. Labels wrap modal components with text as a label and optional description.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#label}
 */
export function Label(props: Label.Props): APILabelComponent {
    return {
        type: ComponentType.Label,
        component: JSX.useSingleToArray(props.children)[0],
        label: props.label,
        description: props.description,
        id: props.id
    }
}

export namespace Label {
    export interface Props extends Omit<APILabelComponent, 'component'|'type'> {
        /**
         * The component within the label
         */
        children: JSX.SingleOrArray<APIComponentInLabel>;
    }
}
