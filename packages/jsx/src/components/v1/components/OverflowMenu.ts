import { ComponentType, type APIOverflowMenuComponent, type APIOverflowMenuGroup } from 'discord-api-types/v10';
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
export function OverflowMenu(props: OverflowMenu.Props): APIOverflowMenuComponent {
    return {
        type: ComponentType.OverflowMenu,
        groups: JSX.useSingleToArray(props.children),
        id: props.id,
    };
}

export namespace OverflowMenu {
    export interface Props extends Omit<APIOverflowMenuComponent, 'type'|'groups'> {
        /**
         * The groups of menu action items displayed in the menu
         */
        children: JSX.SingleOrArray<APIOverflowMenuGroup>;
    }
}
