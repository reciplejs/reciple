import { detectPackageManager, installDependencies, installDependenciesCommand, packageManagers, runScriptCommand, type PackageManagerName } from 'nypm';
import path from 'node:path';
import { box, cancel, confirm, intro, isCancel, outro, password, select, tasks, text } from '@clack/prompts';
import { existsSync, statSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { NotAnError } from '../errors/NotAnError.js';
import { colors } from '@prtty/prtty';
import { directories } from 'ignore-by-default';
import { config as loadEnv } from 'dotenv';
import { CLI } from '../utils/CLI.js';
import { PackageJsonBuilder } from '@reciple/utils';
import { RuntimeEnvironment } from '../utils/RuntimeEnvironment.js';
import { slug } from 'github-slugger';
import { validRange } from 'semver';

export class ProjectTemplate implements ProjectTemplate.Options {
    public token?: string;
    public directory?: string;
    public isInstall?: boolean;
    public isDefault?: boolean;
    public isTypescript?: boolean;
    public packageManager?: PackageManagerName;

    get root() {
        return this.directory ?? './';
    }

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
                directory: async () => await ProjectTemplate.askDirectory({
                    directory: this.directory
                }),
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
                    }),
                isInstall: async () => this.isInstall ??
                    await ProjectTemplate.askInstall()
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
        this.isInstall = data.isInstall;

        return true;
    }

    public async copyFiles(): Promise<void> {
        const assets = path.join(
            ProjectTemplate.assetsRoot,
            'files',
            this.isTypescript ? 'ts' : 'js'
        );

        const globalAssets = path.join(
            ProjectTemplate.assetsRoot,
            'files',
            'global'
        );

        await Promise.all([
            ...(await readdir(assets))
                .map(async (file) => {
                    const source = path.join(assets, file);
                    const dest = path.join(this.root, file);
                    await copyFile(source, dest);
                }),
            ...(await readdir(globalAssets))
                .map(async (file) => {
                    const source = path.join(globalAssets, file);
                    const dest = path.join(this.root, file.startsWith('dot.') ? `.${file.slice(4)}` : file);
                    await copyFile(source, dest);
                })
        ]);
    }

    public async createPackageJSON(): Promise<void> {
        const packageJSON: PackageJsonBuilder = new PackageJsonBuilder({
            name: this.directory ? slug(path.basename(this.directory)) : 'reciple-app',
            private: true,
            type: 'module'
        });

        packageJSON.addScript('dev', 'reciple dev');
        packageJSON.addScript('start', 'reciple start');
        packageJSON.addScript('build', 'reciple build');

        const dependencies = {
            ...RuntimeEnvironment.packageJSON.dependencies,
            ...RuntimeEnvironment.packageJSON.devDependencies,
            ...RuntimeEnvironment.packageJSON.peerDependencies
        };

        packageJSON.addDependency('@reciple/core', validRange(dependencies['@reciple/core']) ? dependencies['discord.js'] : 'latest');
        packageJSON.addDependency('@reciple/jsx', validRange(dependencies['@reciple/jsx']) ? dependencies['discord.js'] : 'latest');
        packageJSON.addDependency('discord.js', validRange(dependencies['discord.js']) ? dependencies['discord.js'] : 'latest');
        packageJSON.addDependency('reciple', `^${RuntimeEnvironment.packageJSON.version}`);

        if (this.isTypescript) {
            packageJSON.addDependency('@types/node', dependencies['@types/node'], true);
            packageJSON.addDependency('typescript', dependencies['typescript'], true);
        }

        packageJSON.write(path.join(this.root, 'package.json'), true);
    }

    public async createModules(): Promise<void> {
        await mkdir(path.join(this.root, 'src'), { recursive: true });

        const source = path.join(ProjectTemplate.assetsRoot, 'modules', this.isTypescript ? 'ts' : 'js');
        const files = await readdir(source);

        await Promise.all(
            files.map(async (file) => {
                const sourceFile = path.join(source, file);
                const destFile = path.join(this.root, 'src', file);
                const data = await readFile(sourceFile, 'utf8');

                await writeFile(
                    destFile,
                    data
                );
            })
        );
    }

    public async install(options?: ProjectTemplate.InstallOptions): Promise<void> {
        if (!this.isInstall) return;

        const install = () => installDependencies({
            cwd: this.root,
            packageManager: this.packageManager,
            silent: true
        });

        if (options?.showSpinner === false) {
            await install();
            return;
        }

        await tasks([
            {
                title: 'Installing dependencies',
                task: async () => await install() && 'Dependencies installed successfully'
            }
        ]);
    }

    public async finish(): Promise<void> {
        let output = [];

        const relative = path.relative(process.cwd(), this.root);

        if (relative) {
            output.push(` • ${colors.cyan().bold(`cd ${relative}`)}`);
        }

        if (!this.isInstall) {
            output.push(` • ${colors.cyan().bold(installDependenciesCommand(this.packageManager ?? 'npm'))}   ${colors.dim('(Install dependencies)')}`);
        }

        output.push(` • ${colors.cyan().bold(runScriptCommand(this.packageManager ?? 'npm', 'start'))} ${colors.dim('(Preview)')}`);
        output.push(` • ${colors.cyan().bold(runScriptCommand(this.packageManager ?? 'npm', 'dev'))}   ${colors.dim('(Development)')}`);
        output.push(` • ${colors.cyan().bold(runScriptCommand(this.packageManager ?? 'npm', 'build'))} ${colors.dim('(Build)')}`);

        box(
            output.join('\n'),
            ` ${colors.bold().green('✔')} You're all set! `,
            { width: 'auto' }
        );

        outro('Done!');
    }

    public static async askDirectory(options?: ProjectTemplate.AskDirectoryOptions): Promise<string|symbol> {
        const directory = options?.directory ?? await text({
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

    public static async askInstall(): Promise<boolean|symbol> {
        return await confirm({
            message: 'Would you like to install the dependencies for this project?',
            active: 'Yes',
            inactive: 'No',
            initialValue: true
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

    export interface InstallOptions {
        showSpinner?: boolean;
    }

    export interface AskDirectoryOptions {
        directory?: string;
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
