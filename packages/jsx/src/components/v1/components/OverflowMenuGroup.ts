import { type APIMenuActionItemComponent, type APIOverflowMenuGroup } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * An Overflow Menu is an interactive component that can only be used in messages. When clicked, it displays a dropdown menu of grouped action items.
 *
 * Overflow menus must be placed inside an Action Row or a Section's `accessory` field and require the components v2 message flag.
 *
 * @jsx
 * @see {@link https://docs.discord.com/developers/components/reference}
 * @unstable This component is not publicly released and is currently in preview.
 */
export function OverflowMenuGroup(props: OverflowMenuGroup.Props): APIOverflowMenuGroup {
    return {
        label: props.label,
        components: JSX.useSingleToArray(props.children)
    };
}

export namespace OverflowMenuGroup {
    export interface Props extends Omit<APIOverflowMenuGroup, 'components'> {
        /**
         * The menu action items in the group
         */
        children: JSX.SingleOrArray<APIMenuActionItemComponent>;
    }
}
