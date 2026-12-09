import { isDebugging, type PackageJson } from '@reciple/utils';
import { defineCommand, runMain, type CommandDef, type SubCommandsDef } from 'citty';
import { RuntimeEnvironment } from './RuntimeEnvironment.js';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { isCancel, type PromptGroup, type PromptGroupAwaitedReturn, type PromptGroupOptions } from '@clack/prompts';

export class CLI {
    public readonly build: string;
    public readonly version: string;
    public readonly command: CommandDef<typeof CLI.args>;

    public constructor(options?: CLI.Options) {
        this.build = options?.build || CLI.build!;
        this.version = String(this.build.split('-')[0]);

        this.command = defineCommand({
            meta: {
                name: options?.name
                    ?? RuntimeEnvironment.packageJSON.name
                    ?? (typeof RuntimeEnvironment.packageJSON.bin == 'string' ? RuntimeEnvironment.packageJSON.bin : undefined),
                description: options?.description ?? RuntimeEnvironment.packageJSON.description,
                version: this.version
            },
            args: CLI.args,
            subCommands: () => this.loadSubCommands(),
            setup: ctx => {
                if (ctx.args.env) {
                    loadEnv({
                        path: ctx.args.env,
                        debug: ctx.args.debug,
                        quiet: !ctx.args.debug
                    });
                }
            },
        });
    }

    public async run() {
        await runMain(this.command);
    }

    public async loadSubCommands(): Promise<SubCommandsDef> {
        const commandsDir = path.join(path.dirname(CLI.bin), 'commands');
        const files = await readdir(commandsDir);

        const subcommands: SubCommandsDef = {};

        for (const file of files) {
            if (file.endsWith('d.mts')) continue;

            const name = path.parse(file).name;

            subcommands[name] = () => import(`file://${path.join(commandsDir, file)}`).then(m => m.default ?? m);
        }

        return subcommands;
    }
}

export namespace CLI {
    export const build = process.env.__VERSION__;
    export const root = path.resolve(import.meta.dirname, '../../../');
    export const bin = path.join(root, 'dist/bin/reciple.mjs');

    export interface Options {
        packageJSON?: PackageJson;
        name?: string;
        description?: string;
        build?: string;
    }

    export const args = {
        env: {
            type: 'string',
            default: '.env',
            valueHint: 'file',
            description: 'Load environment variables from a file',
        },
        debug: {
            type: 'boolean',
            default: isDebugging(),
            description: 'Enable debug mode',
            negativeDescription: 'Disable debug mode'
        }
    } as const;

    type Prettify<T> = {
        [P in keyof T]: T[P];
    } & {};

    export async function groupPrompts<T>(prompts: PromptGroup<T>, opts?: PromptGroupOptions<T>): Promise<Prettify<PromptGroupAwaitedReturn<T>>|null> {
        const results = {} as Prettify<PromptGroupAwaitedReturn<T>>;

        for (const key of Object.keys(prompts) as (keyof T)[]) {
            const result = await Promise.resolve(prompts[key]({ results }));

            if (isCancel(result)) {
                opts?.onCancel?.({ results });
                return null;
            }

            // @ts-expect-error
            results[key] = result;
        }

        return results;
    }
}
