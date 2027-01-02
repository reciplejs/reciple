import type { Colors } from './constants.js';

export type ColorResolvable =
    |keyof typeof Colors
    |'Random'
    |[red: number, green: number, blue: number]
    |`#${string}`
    |number;
