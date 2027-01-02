import type { PollQuestionMedia as IPollQuestionMedia } from 'discord.js';
import { JSX } from '../../../structures/JSX.js';
import type { Poll } from './Poll.js';

export function PollQuestionMedia(props: PollQuestionMedia.Props): Partial<Poll.Data> {
    return {
        question: {
            text: JSX.useStringify(props.children) || null,
        }
    };
}

export namespace PollQuestionMedia {
    export interface Props extends Partial<IPollQuestionMedia> {
        children?: JSX.SingleOrArray<unknown>;
    }

    export interface Data {
        text: string|null;
    }
}
