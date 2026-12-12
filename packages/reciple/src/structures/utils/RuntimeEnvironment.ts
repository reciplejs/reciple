import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { RecipleError } from '@reciple/core';
import type { PackageJson } from '@reciple/utils';

const pkgJSON = await import('../../../package.json', { with: { type: 'json' } }).then(m => m.default as PackageJson);

export namespace RuntimeEnvironment {
    export type Type = 'node'|'deno'|'bun';

    export const cwd = process.cwd();

    export const packageJSON = pkgJSON;

    export const exitEvents = [
        'SIGHUP',
        'SIGINT',
        'SIGQUIT',
        'SIGABRT',
        'SIGALRM',
        'SIGTERM',
        'SIGBREAK',
        'SIGUSR2',
    ];

    export const exitEventsDescription: Partial<Record<NodeJS.Signals, string>> = {
        'SIGHUP': 'Terminal closed',
        'SIGINT': 'Interrupted',
        'SIGQUIT': 'Quit',
        'SIGABRT': 'Aborted',
        'SIGALRM': 'Alarm',
        'SIGTERM': 'Terminated',
        'SIGBREAK': 'Break',
        'SIGUSR2': 'User signal 2'
    };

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

    export function setCurrentDirectory(cwd?: string): void {
        cwd ??= RuntimeEnvironment.cwd;

        if (!existsSync(cwd) || !statSync(cwd).isDirectory()) {
            throw new RecipleError({
                message: 'Cannot set current directory to a non-existent or non-directory path.'
            });
        }

        process.chdir(cwd);
    }
}
