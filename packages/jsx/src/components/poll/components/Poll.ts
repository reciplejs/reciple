import type { PollLayoutType } from 'discord-api-types/v10';
import { JSX } from '../../../structures/JSX.js';
import type { PollAnswer } from './PollAnswer.js';
import type { PollQuestionMedia } from './PollQuestionMedia.js';

export function Poll(props: Poll.Props): Poll.Data {
    const data: Partial<Poll.Data> = {
        layoutType: props.layoutType,
        duration: props.duration ?? 24,
        allowMultiselect: props.allowMultiselect ?? false
    };

    for (const child of JSX.useSingleToArray(props.children).filter(d => !!d)) {
        Object.assign(data, child);
    }

    return data as Poll.Data;
}

export namespace Poll {
    export interface Props extends Omit<Data, 'answers'|'question'> {
        children?: JSX.SingleOrArray<Data>;
    }

    export interface Data {
        question: PollQuestionMedia.Data;
        answers: readonly PollAnswer.Data[];
        duration?: number;
        allowMultiselect?: boolean;
        layoutType?: PollLayoutType;
    }
}
