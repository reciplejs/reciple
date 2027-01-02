import { ComponentType, type APIBaseComponent, type APISectionAccessoryComponent, type APISectionComponent, type APITextDisplayComponent } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * A Section is a top-level layout component that allows you to join text contextually with an accessory.
 *
 * Sections are only available in messages.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#section}
 */
export function Section(props: Section.Props): APISectionComponent {
    const children = JSX.useSingleToArray(props.children);

    return {
        type: ComponentType.Section,
        components: children.filter(c => c.type === ComponentType.TextDisplay),
        accessory: children.find(c => c.type !== ComponentType.TextDisplay)!,
        id: props.id
    };
}

export namespace Section {
    export interface Props extends Omit<APIBaseComponent<ComponentType>, 'type'>  {
        children: JSX.SingleOrArray<APITextDisplayComponent|APISectionAccessoryComponent>;
    }
}
