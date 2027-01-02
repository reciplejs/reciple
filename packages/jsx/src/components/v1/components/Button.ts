import { ButtonStyle, ComponentType, type APIButtonBase, type APIButtonComponent, type APIMessageComponentEmoji } from 'discord-api-types/v10';
import { JSX } from '../../../jsx-runtime.js';

/**
 * A Button is an interactive component that can only be used in messages. It creates clickable elements that users can interact with, sending an interaction to your app when clicked.
 *
 * Buttons must be placed inside an Action Row or a Section's accessory field.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#button}
 */
export function Button(props: Button.Props): APIButtonComponent {
    switch (props.style) {
        case ButtonStyle.Link:
            return {
                type: ComponentType.Button,
                style: ButtonStyle.Link,
                url: props.url,
                label: JSX.useStringify(props.children),
                emoji: props.emoji
            };
        case ButtonStyle.Premium:
            return {
                type: ComponentType.Button,
                style: ButtonStyle.Premium,
                sku_id: props.sku_id
            };
        default:
            return {
                type: ComponentType.Button,
                style: props.style ?? ButtonStyle.Primary,
                custom_id: props.customId,
                label: JSX.useStringify(props.children),
                emoji: props.emoji
            };
    }
}

export namespace Button {
    export type Props = PropsWithCustomId|PropsWithSKUId|PropsWithURL;

    export interface PropsWithCustomId extends Omit<APIButtonBase<ButtonStyle.Danger|ButtonStyle.Primary|ButtonStyle.Secondary|ButtonStyle.Success>, 'type'> {
        /**
         * The custom_id to be sent in the interaction when clicked; 1-100 characters
         */
        customId: string;
        /**
         * The label to be displayed on the button; max 80 characters
         */
        children?: JSX.SingleOrArray<unknown>;
        /**
         * The emoji to display to the left of the text
         */
        emoji?: APIMessageComponentEmoji;
    }

    export interface PropsWithSKUId extends Omit<APIButtonBase<ButtonStyle.Premium>, 'type'> {
        /**
         * The id for a purchasable SKU
         */
        sku_id: string;
    }

    export interface PropsWithURL extends Omit<APIButtonBase<ButtonStyle.Link>, 'type'> {
        /**
         * The URL to direct users to when clicked for Link buttons; max 512 characters
         */
        url: string;
        /**
         * The label to be displayed on the button; max 80 characters
         */
        children?: JSX.SingleOrArray<unknown>;
        /**
         * The emoji to display to the left of the text
         */
        emoji?: APIMessageComponentEmoji;
    }
}
