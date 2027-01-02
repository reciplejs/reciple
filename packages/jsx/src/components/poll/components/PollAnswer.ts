import { JSX } from '../../../structures/JSX.js';

export function PollAnswer(props: PollAnswer.Props): PollAnswer.Data {
    return {
        emoji: props.emoji ? String(props.emoji) : undefined,
        text: JSX.useStringify(props.children)
    };
}

export namespace PollAnswer {
    export interface Props extends Omit<Data, 'text'> {
        children?: JSX.SingleOrArray<unknown>;
    }

    export interface Data {
        text: string;
        emoji?:
            |`${'' | 'a:'}${string}:${string}`
            |`<${'' | 'a'}:${string}:${string}>`
            |string
            |{ toString(): string; };
    }
}
