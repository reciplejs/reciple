import { ComponentType, type APITextDisplayComponent } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * A Text Display is a top-level content component that allows you to add text to your message formatted with markdown and mention users and roles. This is similar to the content field of a message, but allows you to add multiple text components, controlling the layout of your message.
 *
 * The character count of all text display components in a message or modal may total up to 4000 characters.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#text-display}
 */
export function TextDisplay(props: TextDisplay.Props): APITextDisplayComponent {
    return {
        type: ComponentType.TextDisplay,
        content: JSX.useStringify(props.children),
        id: props.id
    };
}

export namespace TextDisplay {
    export interface Props extends Omit<APITextDisplayComponent, 'type'|'content'> {
        /**
         * Text that will be displayed similar to a message (up to 4000 characters)
         */
        children?: JSX.SingleOrArray<unknown>;
    }
}
