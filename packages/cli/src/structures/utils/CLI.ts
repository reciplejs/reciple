import path from 'node:path';

export class CLI {}

export namespace CLI {
    export const root = path.resolve(import.meta.dirname, '../../../');
}
