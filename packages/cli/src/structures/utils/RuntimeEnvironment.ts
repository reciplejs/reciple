import path from 'node:path';

export class RuntimeEnvironment {
    public static stopping: boolean = false;
}

export namespace RuntimeEnvironment {
    export type Type = 'node'|'deno'|'bun';

    export function get(): Type|null {
        if ('isBun' in process && process.isBun && process.versions.bun) return 'bun';
        if ('deno' in process.versions && process.versions.deno) return 'deno';
        if (process.versions.node) return 'node';

        return null;
    }

    export interface IsPathOutsideOptions {
        path: string;
        dir: string;
    }

    export function isPathOutside(options: IsPathOutsideOptions): boolean {
        const relative = path.relative(options.dir, options.path);
        return relative.startsWith('..') || path.isAbsolute(relative);
    }
}
