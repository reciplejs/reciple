import { genArrayFromRaw, genDynamicImport, genImport, genString } from 'knitwork';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { build, type InlineConfig } from 'tsdown';

export class ProjectBuilder {
    public readonly entry: string;
    public readonly modules: string[];
    public readonly config: string;
    public readonly output: InlineConfig;

    public get root() {
        return path.dirname(this.entry);
    }

    public constructor(options: ProjectBuilder.Options) {
        this.entry = options.entry;
        this.modules = options.modules;
        this.config = options.config;
        this.output = options.output;
    }

    public createModuleImports(): string[] {
        const files = this.modules.map(file => path.relative(this.root, file));
        const moduleImports: string[] = [];

        for (let i = 0; i < files.length; i++) {
            const importStatement = genDynamicImport(`./${ProjectBuilder.filepathTstoJs(files[i])}`, { wrapper: false });

            moduleImports.push(`await ${importStatement}.then(m => ModuleLoader.setModuleFilepath(m.default || m, ${genString(files[i])}))`);
        }

        return moduleImports;
    }

    public createEntry(options?: ProjectBuilder.EntryOptions): string {
        const content: string[] = [];

        content.push(`#!/usr/bin/env node`);
        content.push(genImport('reciple', ['Runner', 'ModuleLoader']));
        content.push(genImport(`./${ProjectBuilder.filepathTstoJs(path.relative(this.root, this.config))}`, { name: '*', as: 'config' }));
        content.push(`const getModules = async () => ${genArrayFromRaw(this.createModuleImports())};`);
        content.push(`const runner = new Runner();`);
        content.push(`await runner.load({ config });`);
        content.push(`runner.client?.modules.add(await getModules());`)
        content.push(`await runner.start({ registerCommands: ${!!options?.registerCommands} });`);

        return content.join('\n');
    }

    public async build(entryOptions?: ProjectBuilder.EntryOptions): Promise<void> {
        const content: string = this.createEntry(entryOptions);

        await writeFile(this.entry, content);

        const i = await build({
            config: false,
            ...this.output,
            entry: this.entry,
            deps: {
                neverBundle: true,
                ...this.output.deps
            },
            outputOptions: {
                codeSplitting: false,
                ...this.output.outputOptions
            }
        }).finally(async () => {
            await rm(this.entry);
        });
    }

    public static filepathTstoJs(filepath: string): string {
        const parsed = path.parse(filepath);

        switch (parsed.ext) {
            case '.ts':
                parsed.ext = '.js';
                break;
            case '.tsx':
                parsed.ext = '.jsx';
                break;
            case '.mts':
                parsed.ext = '.mjs';
                break;
            case '.mtsx':
                parsed.ext = '.mjsx';
                break;
        }

        parsed.base = `${parsed.name}${parsed.ext}`;

        return path.format(parsed);
    }
}

export namespace ProjectBuilder {
    export interface Options {
        entry: string;
        modules: string[];
        config: string;
        output: Omit<InlineConfig, 'entry'>;
    }

    export interface EntryOptions {
        registerCommands?: boolean;
    }
}
