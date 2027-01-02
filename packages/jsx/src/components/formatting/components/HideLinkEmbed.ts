import { hideLinkEmbed } from 'discord.js';

/**
 * @jsx
 */
export function HideLinkEmbed({ url }: HideLinkEmbed.Props): string {
    return hideLinkEmbed(url);
}

export namespace HideLinkEmbed {
    export interface Props {
        url: string;
    }
}
