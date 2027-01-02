import type { APIModalInteractionResponseCallbackComponent, APIModalInteractionResponseCallbackData } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 * @see {@link https://discord.com/developers/docs/interactions/receiving-and-responding#interaction-response-object-modal}
 */
export function Modal(props: Modal.Props): APIModalInteractionResponseCallbackData {
    return {
        custom_id: props.customId,
        title: props.title,
        components: JSX.useSingleToArray(props.children)
    };
}

export namespace Modal {
    export interface Props {
        /**
         * A developer-defined identifier for the component, max 100 characters
         */
        customId: string;
        /**
         * The title of the popup modal, max 45 characters
         */
        title: string;
        /**
         * Between 1 and 5 (inclusive) components that make up the modal
         *
         * @remarks Using action rows inside modals is deprecated.
         */
        children: JSX.SingleOrArray<APIModalInteractionResponseCallbackComponent>;
    }
}
