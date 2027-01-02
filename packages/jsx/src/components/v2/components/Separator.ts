import { ComponentType, type APISeparatorComponent } from 'discord-api-types/v10';

/**
 * A Separator is a top-level layout component that adds vertical padding and visual division between other components.
 *
 * Separators are only available in messages.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#separator}
 */
export function Separator(props: Separator.Props): APISeparatorComponent {
    return {
        type:  ComponentType.Separator,
        divider: props.divider,
        spacing: props.spacing,
        id: props.id
    };
}

export namespace Separator {
    export interface Props extends Omit<APISeparatorComponent, 'type'> {}
}
