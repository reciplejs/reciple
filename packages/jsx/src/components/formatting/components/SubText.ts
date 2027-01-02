import { subtext } from 'discord.js';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 */
export function SubText({ children }: SubText.Props): string {
    return subtext(JSX.useStringify(children));
}

export namespace SubText {
    export interface Props {
        children?: JSX.SingleOrArray<unknown>;
    }
}
