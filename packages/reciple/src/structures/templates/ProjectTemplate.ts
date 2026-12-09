import { detectPackageManager, packageManagers, type PackageManagerName } from 'nypm';
import path from 'node:path';
import { cancel, confirm, intro, isCancel, password, select, text } from '@clack/prompts';
import { existsSync, statSync } from 'node:fs';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { NotAnError } from '../utils/NotAnError.js';
import { colors } from '@prtty/prtty';
import { directories } from 'ignore-by-default';
import { config as loadEnv } from 'dotenv';
import { CLI } from '../utils/CLI.js';

export class ProjectTemplate implements ProjectTemplate.Options {
    public token?: string;
    public directory?: string;
    public isInstall?: boolean;
    public isDefault?: boolean;
    public isTypescript?: boolean;
    public packageManager?: PackageManagerName;

    public constructor(options?: ProjectTemplate.Options) {
        this.token = options?.token;
        this.directory = options?.directory;
        this.isInstall = options?.isInstall;
        this.isDefault = options?.isDefault;
        this.isTypescript = options?.isTypescript;
        this.packageManager = options?.packageManager;
    }

    public async ask(): Promise<boolean> {
        intro(colors.bold().black().bgCyan(` reciple create - v${CLI.build} `));

        const data = await CLI.groupPrompts(
            {
                directory: async () => this.directory ?? await ProjectTemplate.askDirectory(),
                isTypescript: async () => this.isTypescript ??
                    confirm({
                        message: 'Would you like to use TypeScript?',
                        active: 'Yes',
                        inactive: 'No',
                        initialValue: true
                    }),
                token: async ({ results }) => this.token
                    ?? await ProjectTemplate.askToken({
                        env: path.join(results.directory ?? './', '.env')
                    }),
                packageManager: async ({ results }) => this.packageManager ??
                    await ProjectTemplate.askPackageManager({
                        root: results.directory
                    })
            },
            {
                onCancel: () => {
                    cancel('Operation cancelled.');
                }
            }
        );

        if (!data) return false;

        this.directory = data.directory;
        this.isTypescript = data.isTypescript;
        this.token = data.token as string;
        this.packageManager = data.packageManager as PackageManagerName;

        return true;
    }

    public static async askDirectory(): Promise<string|symbol> {
        const directory = await text({
            message: 'Enter the project directory',
            placeholder: 'Leave blank to use the current directory',
            defaultValue: './',
            validate: value => {
                value = path.resolve(value ?? './');

                if (existsSync(value) && !statSync(value).isDirectory()) {
                    return 'Invalid directory';
                }
            }
        });

        if (isCancel(directory)) return directory;

        const stats = await stat(directory).catch(() => undefined);
        const relative = path.relative(process.cwd(), directory);

        if (!stats?.isDirectory()) {
            throw new NotAnError(`The path ${colors.cyan(relative)} is not a directory.`);
        }

        if (!stats) {
            await mkdir(directory, { recursive: true });
        }

        const ignore = directories();
        const files = (await readdir(directory)).filter(f => !ignore.includes(f));

        if (files.length) {
            const overwrite = await confirm({
                message: `The directory ${colors.cyan(relative)} is not empty. Would you like to overwrite it?`,
                active: 'Yes',
                inactive: 'No',
                initialValue: false
            });

            if (!overwrite) throw new NotAnError(`Directory ${colors.cyan(relative)} is not empty.`);
            if (isCancel(overwrite)) return overwrite;
        }

        return directory || './';
    }

    public static async askToken(options?: ProjectTemplate.AskTokenOptions): Promise<string|symbol|undefined> {
        const env: NodeJS.ProcessEnv = {};

        loadEnv({
            path: options?.env ?? '.env',
            processEnv: env
        });

        if (env[options?.tokenKey ?? 'DISCORD_TOKEN']?.trim()) {
            const skip = await confirm({
                message: 'A token is already defined in the .env file. Would you like to use it?',
                active: 'Yes',
                inactive: 'No',
                initialValue: true
            });

            if (isCancel(skip)) return skip;
            if (skip) return;
        }

        const token = await password({ message: 'Enter the token for bot authentication' }) || undefined;
        if (isCancel(token)) return token;

        await writeFile(
            options?.env ?? '.env',
            `\n${options?.tokenKey ?? 'DISCORD_TOKEN'}=${token ?? ''}\n`,
            { encoding: 'utf-8', flag: 'a' }
        );

        return token;
    }

    public static async askPackageManager(options?: ProjectTemplate.AskPackageManagerOptions): Promise<PackageManagerName|symbol> {
        const defaultPackageManager = options?.default ?? await detectPackageManager(options?.root ?? process.cwd()).then(p => p?.name) ?? 'npm';

        return await select({
            message: 'Select a package manager for your project',
            options: [
                { value: defaultPackageManager, label: defaultPackageManager },
                ...packageManagers
                    .map(p => ({ value: p.name, label: p.name }))
                    .filter(p => p.value !== defaultPackageManager)
            ],
            initialValue: defaultPackageManager
        });
    }
}

export namespace ProjectTemplate {
    export interface Options {
        token?: string;
        directory?: string;
        isInstall?: boolean;
        isDefault?: boolean;
        isTypescript?: boolean;
        packageManager?: PackageManagerName;
    }

    export interface AskTokenOptions {
        env?: string;
        tokenKey?: string;
    }

    export interface AskPackageManagerOptions {
        default?: PackageManagerName;
        root?: string;
    }

    export const assetsRoot = path.join(import.meta.dirname, '../../../assets');
}
