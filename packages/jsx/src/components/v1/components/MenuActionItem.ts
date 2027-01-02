import { ComponentType, type APIMenuActionItemComponent, type APIMenuActionItemComponentWithCustomId, type APIMenuActionItemComponentWithURL } from 'discord-api-types/v10';

export function MenuActionItem(props: MenuActionItem.Props): APIMenuActionItemComponent {
    const data: Omit<APIMenuActionItemComponent, 'custom_id'|'url'> = {
        type: ComponentType.MenuActionItem,
        label: props.label,
        emoji: props.emoji,
        disabled: props.disabled,
        description: props.description,
        style: props.style,
        id: props.id
    };

    if ('customId' in props) {
        return {
            ...data,
            custom_id: props.customId
        } as APIMenuActionItemComponentWithCustomId;
    }

    if ('url' in props) {
        return {
            ...data,
            url: props.url
        } as APIMenuActionItemComponentWithURL;
    }

    throw new Error('MenuActionItem must have either a customId or a url');
}

export namespace MenuActionItem {
    export type Props = PropsWithCustomId | PropsWithURL;

    export interface PropsWithCustomId extends Omit<APIMenuActionItemComponentWithCustomId, 'type'|'custom_id'> {
        /**
         * The custom_id to be sent in the interaction when clicked; 1-100 characters
         */
        customId: string;
    }

    export interface PropsWithURL extends Omit<APIMenuActionItemComponentWithURL, 'type'> {}
}
