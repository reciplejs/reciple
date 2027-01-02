import { codeBlock } from 'discord.js';
import { JSX } from '../../../jsx-runtime.js';

/**
 * @jsx
 */
export function CodeBlock({ children, lang }: CodeBlock.Props): string {
    return lang
        ? codeBlock(lang, JSX.useStringify(children)) + '\n'
        : codeBlock(JSX.useStringify(children)) + '\n';
}

export namespace CodeBlock {
    export interface Props {
        children?: JSX.SingleOrArray<unknown>;
        lang?: string;
    }
}
