import { ComponentType, type APIComponentInContainer, type APIContainerComponent } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';
import { resolveColor } from '../../../helpers/utils.js';
import type { ColorResolvable } from '../../../helpers/types.js';

/**
 * A Container is a top-level layout component. Containers are visually distinct from surrounding components and has an optional customizable color bar.
 *
 * Containers are only available in messages.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#container}
 */
export function Container(props: Container.Props): APIContainerComponent {
    const data: APIContainerComponent = {
        type: ComponentType.Container,
        accent_color: props.accentColor ? resolveColor(props.accentColor) : undefined,
        components: JSX.useSingleToArray(props.children),
        spoiler: props.spoiler,
        id: props.id
    };

    return data;
}

export namespace Container {
    export interface Props extends Omit<APIContainerComponent, 'type'|'accent_color'|'components'> {
        accentColor?: ColorResolvable;
        children: JSX.SingleOrArray<APIComponentInContainer>;
    }
}
