import { Colors } from './constants.js';
import type { ColorResolvable } from './types.js';

export function resolveColor(color: ColorResolvable): number {
    if (color === 'Random') {
        return Math.floor(Math.random() * (0xffffff + 1));
    }

    if (typeof color === 'string' && /^#?[\da-f]{6}$/i.test(color)) {
        return parseInt(color.replace('#', ''), 16);
    }

    if (Array.isArray(color) && color.length === 3) {
        const [red, green, blue] = color;
        return (red << 16) + (green << 8) + blue;
    }

    if (typeof color === 'number') {
        return color;
    }

    if (color in Colors) {
        return Colors[color as keyof typeof Colors];
    }

    throw new Error(`Invalid color: ${color}`);
}
