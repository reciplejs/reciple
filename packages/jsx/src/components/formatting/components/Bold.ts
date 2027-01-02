import { bold } from 'discord.js';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 */
export function Bold({ children }: Bold.Props): string {
    return bold(JSX.useStringify(children));
}

export namespace Bold {
    export interface Props {
        children?: JSX.SingleOrArray<unknown>;
    }
}
