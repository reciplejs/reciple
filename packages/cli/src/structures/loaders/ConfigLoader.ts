import { ModuleLoader } from './ModuleLoader.js';
import type { Logger } from '@prtty/print';
import type { Client, Config } from '@reciple/core';
import { ConfigLoaderError } from '../errors/ConfigError.js';
import type { ShardingManagerOptions } from 'discord.js';
import path from 'node:path';
import { CLI } from '../utils/CLI.js';
import { copyFile, mkdir, readdir, stat } from 'node:fs/promises';
import type { EventListenerManager } from '../managers/EventListenerManager.js';
import type { ModuleManager } from '../managers/ModuleManager.js';

declare module "@reciple/core" {
    interface Config {
        token?: string;
        // TODO: Add proper typing for module loader config
        modules?: unknown;
    }

    interface Client {
        events: EventListenerManager;
        modules: ModuleManager;
        logger: Logger;
    }
}

export class ConfigLoader {
    private _data: ConfigLoader.Data|null = null;

    public get data(): ConfigLoader.Data {
        if (!this._data) {
            throw new ConfigLoaderError(`No config data loaded. Please load the config file first.`);
        }

        return this._data;
    }

    public constructor(public readonly filepath: string) {}

    public async load(options?: Omit<ModuleLoader.ImportModuleOptions, 'file'>): Promise<this> {
        this._data = await ModuleLoader.import({ file: this.filepath, ...options }) ?? null;
        return this;
    }

    public static async find(options?: ConfigLoader.FindOptions): Promise<ConfigLoader|null> {
        const cwd = options?.cwd ?? process.cwd();
        const directories = options?.directories ?? [cwd, path.join(cwd, '.config')];
        const filenames = options?.filenames ?? ConfigLoader.filenames;

        for (const directory of directories) {
            const stats = await stat(directory).catch(() => null);

            if (!stats?.isDirectory()) continue;

            const file = (await readdir(directory)).find(f => filenames.includes(f));

            if (file) {
                return new ConfigLoader(path.join(directory, file));
            }
        }

        return null;
    }

    public static async create(options: ConfigLoader.CreateOptions): Promise<ConfigLoader> {
        const stats = await stat(options.filepath).catch(() => null);

        if (stats?.isFile() && !options.overwrite) {
            throw new ConfigLoaderError(`Config file already exists.`);
        }

        const directory = path.dirname(options.filepath);
        const dirStats = await stat(directory).catch(() => null);

        if (!dirStats?.isDirectory()) {
            await mkdir(directory, { recursive: true });
        }

        const template = options.filepath.endsWith('.ts') || options.filepath.endsWith('.mts')
            ? ConfigLoader.templates['ts']
            : ConfigLoader.templates['js'];

        await copyFile(template, options.filepath);

        return new ConfigLoader(options.filepath);
    }
}

export namespace ConfigLoader {
    export interface Data {
        client: Client;
        config?: Config;
        logger?: Logger;
        sharding?: ShardingManagerOptions;
    }

    export interface FindOptions {
        cwd?: string;
        directories?: string[];
        filenames?: string[];
    }

    export interface CreateOptions {
        filepath: string;
        overwrite?: boolean;
    }

    export const templates = {
        ts: path.join(CLI.root, 'assets/config/reciple.config.ts'),
        js: path.join(CLI.root, 'assets/config/reciple.config.js')
    };

    export const filenames = [
        'reciple.config.ts',
        'reciple.config.mts',
        'reciple.config.js',
        'reciple.config.mjs',
    ];
}
