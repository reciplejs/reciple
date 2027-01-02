import { ComponentType, type APIActionRowComponent, type APIBaseComponent, type APIComponentInActionRow } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';

/**
 * An Action Row is a top-level layout component used in messages. Use in modals is deprecated.
 *
 * @jsx
 * @see {@link https://discord.com/developers/docs/components/reference#action-row}
 */
export function ActionRow<T extends APIComponentInActionRow>({ id, children }: ActionRow.Props<T>): APIActionRowComponent<T> {
    return {
        type: ComponentType.ActionRow,
        components: JSX.useSingleToArray(children),
        id
    };
}

export namespace ActionRow {
    export interface Props<T extends APIComponentInActionRow> extends Omit<APIBaseComponent<ComponentType>, 'type'> {
        /**
         * The components in the ActionRow
         */
        children: JSX.SingleOrArray<T>;
    }
}
