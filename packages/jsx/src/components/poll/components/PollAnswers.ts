import { JSX } from '../../../structures/JSX.js';
import type { Poll } from './Poll.js';
import type { PollAnswer } from './PollAnswer.js';

export function PollAnswers(props: PollAnswers.Props): Partial<Poll.Data> {
    return {
        answers: JSX
            .useSingleToArray(props.children)
            .filter(d => !!d)
    };
}

export namespace PollAnswers {
    export interface Props {
        children?: JSX.SingleOrArray<PollAnswer.Data>;
    }
}
