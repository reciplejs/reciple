import { createJiti, type Jiti, type JitiOptions, type JitiResolveOptions } from 'jiti';
import { RuntimeEnvironment } from '../utils/RuntimeEnvironment.js';
import path from 'node:path';
import EventEmitter from 'node:events';
import { CommandType, type RecipleError } from '@reciple/core';
import type { AnyModule, AnyModuleData } from '../../helpers/types.js';
import { glob, isDynamicPattern } from 'tinyglobby';
import { stat } from 'node:fs/promises';
import { ModuleLoaderError } from '../errors/ModuleLoaderError.js';
import { colors } from '@prtty/prtty';
import { BaseModule } from '../modules/BaseModule.js';
import { ModuleType } from '../../helpers/constants.js';
import { MessageCommandModule } from '../modules/commands/MessageCommandModule.js';
import { SlashCommandModule } from '../modules/commands/SlashCommandModule.js';
import { ContextMenuCommandModule } from '../modules/commands/ContextMenuCommandModule.js';
import { CommandModuleValidator } from '../validation/CommandModuleValidator.js';
import { EventModuleValidator } from '../validation/EventModuleValidator.js';
import { EventModule } from '../modules/events/EventModule.js';
import { PreconditionModuleValidator } from '../validation/PreconditionModule.js';
import { PreconditionModule } from '../modules/PreconditionModule.js';
import { PostconditionModuleValidator } from '../validation/PostconditionModule.js';
import { PostconditionModule } from '../modules/PostconditionModule.js';
import { BaseModuleValidator } from '../validation/BaseModuleValidator.js';

export class ModuleLoader extends EventEmitter<ModuleLoader.Events> {
    public readonly rootDir: string;
    public readonly modules: string[];
    public readonly ignore?: string[];

    public readonly jiti: Jiti;

    public constructor(options?: ModuleLoader.Options) {
        super();

        this.rootDir = options?.rootDir ? path.resolve(options.rootDir) : process.cwd();
        this.modules = options?.modules ?? [];
        this.ignore = options?.ignore;
        this.jiti = createJiti(this.rootDir, options?.jiti);
    }

    public async resolve(filepaths: string[]): Promise<AnyModule[]> {
        const modules: AnyModule[] = [];

        this.emit('resolvingMany', filepaths);

        for (const filepath of filepaths) {
            try {
                this.emit('resolving', filepath);

                const resolved = await this.jiti.import<AnyModule>(
                    path.isAbsolute(filepath) ? `file://${filepath}` : filepath,
                    { default: true }
                );

                Object.assign(resolved, { [BaseModule.filepathSymbol]: filepath });
                modules.push(resolved);

                this.emit('resolved', resolved);
            } catch (error) {
                this._emitOrThrow('resolveError', new ModuleLoaderError({
                    message: `Failed to resolve module: ${colors.yellow(filepath)}`,
                    cause: error
                }));
            }
        }

        this.emit('resolvedMany', modules);
        return modules;
    }

    public async scan(): Promise<string[]> {
        const filepaths: Set<string> = new Set();

        const dynamicPatterns = this.modules.filter(p => isDynamicPattern(p));
        const staticPatterns = this.modules.filter(p => !isDynamicPattern(p));

        const matches = await glob(dynamicPatterns, {
            cwd: this.rootDir,
            ignore: this.ignore,
            onlyFiles: true,
            absolute: true
        });

        for (const match of matches) {
            filepaths.add(match);
        }

        for (const staticPattern of staticPatterns) {
            const resolved = path.resolve(staticPattern);
            const stats = await stat(resolved).catch(() => null);

            const isOutside = RuntimeEnvironment.isPathOutside({
                path: resolved,
                dir: this.rootDir
            });

            if (isOutside) {
                this._emitOrThrow('scanError', new ModuleLoaderError({
                    message: `Module path ${resolved} is outside of the root directory ${this.rootDir}.`
                }));
                continue;
            }

            if (stats && !stats.isFile()) {
                this._emitOrThrow('scanError', new ModuleLoaderError({
                    message: `Module path ${resolved} is not a file.`
                }));
                continue;
            }

            filepaths.add(resolved);
        }

        return Array.from(filepaths);
    }

    public async importModule(options: ModuleLoader.ImportModuleOptions): Promise<AnyModule> {
        const stats = await stat(options.file).catch(() => undefined);

        if (!stats) {
            throw new ModuleLoaderError(`Module not found: ${colors.yellow(options.file)}`);
        }

        const data = await ModuleLoader.import<AnyModule|AnyModuleData|undefined>({
            ...options,
            jiti: {
                jsx: {
                    importSource: '@reciple/jsx',
                    runtime: 'automatic'
                },
                ...options.jiti
            }
        });

        if (BaseModule.isModule(data)) {
            return data;
        }

        if (data && 'moduleType' in data) {
            switch (data?.moduleType) {
                case ModuleType.Command:
                    CommandModuleValidator.isValid(data);
                    switch (data.type) {
                        case CommandType.Message:
                            return MessageCommandModule.from(data);
                        case CommandType.Slash:
                            return SlashCommandModule.from(data);
                        case CommandType.ContextMenu:
                            return ContextMenuCommandModule.from(data);
                        default:
                            throw new ModuleLoaderError(`Unknown command type from module: ${colors.yellow(options.file)}`);
                    }
                case ModuleType.Event:
                    EventModuleValidator.isValid(data);
                    return EventModule.from(data);
                case ModuleType.Precondition:
                    PreconditionModuleValidator.isValid(data);
                    return PreconditionModule.from(data);
                case ModuleType.Postcondition:
                    PostconditionModuleValidator.isValid(data);
                    return PostconditionModule.from(data);
                default:
                    BaseModuleValidator.isValid(data);
                    return BaseModule.from(data);
            }
        }

        BaseModuleValidator.isValid(data);
        return BaseModule.from(data);
    }

    private _emitOrThrow<K extends keyof Pick<ModuleLoader.Events, 'scanError'|'resolveError'>>(event: K, error: Error): boolean {
        if (this.listenerCount(event) > 0) {
            // @ts-expect-error The types are correct.
            return this.emit(event, error);
        }

        throw error;
    }

    public static async import<T = unknown>(options: ModuleLoader.ImportModuleOptions): Promise<T> {
        return createJiti(path.resolve(path.dirname(options.file)), options.jiti)
            .import<T>(
                `./${path.basename(options.file)}`,
                { default: true, try: true, ...options.resolve }
            );
    }

    public static setModuleFilepath<T extends AnyModule>(module: T, filepath: string): T {
        Object.assign(module, { [BaseModule.filepathSymbol]: filepath });
        return module;
    }
}

export namespace ModuleLoader {
    export interface Options {
        rootDir?: string;
        modules?: string[];
        ignore?: string[];
        jiti?: JitiOptions;
    }

    export interface Events {
        scanError: [error: RecipleError];
        resolveError: [error: RecipleError];
        resolved: [modules: AnyModule];
        resolvedMany: [modules: AnyModule[]];
        resolving: [files: string];
        resolvingMany: [files: string[]];
    }

    export interface ImportModuleOptions {
        file: string;
        jiti?: JitiOptions;
        resolve?: JitiResolveOptions;
    }
}
