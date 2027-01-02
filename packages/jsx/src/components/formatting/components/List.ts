import { orderedList, unorderedList, type RecursiveArray } from 'discord.js';

/**
 * @jsx
 */
export function List({ children, type, start }: List.Props): string {
    children ??= [];
    type ??= 'unordered';

    switch (type) {
        case 'ordered':
            return orderedList(children, start) + '\n';
        case 'unordered':
            return unorderedList(children) + '\n';
    }
}

export namespace List {
    export interface Props {
        children?: RecursiveArray<string>;
        type?: 'ordered'|'unordered';
        start?: number;
    }
}
