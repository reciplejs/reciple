import { defineCommand } from 'citty';
import path from 'path';
import { RuntimeEnvironment } from '../../structures/utils/RuntimeEnvironment.js';
import { ConfigLoader } from '../../structures/loaders/ConfigLoader.js';
import { ModuleLoader } from '../../structures/loaders/ModuleLoader.js';
import { genArrayFromRaw, genDynamicImport, genImport, genString } from 'knitwork';
import { rm, writeFile } from 'fs/promises';
import { build } from 'tsdown';

export default defineCommand({
    meta: {
        name: 'build',
        description: 'Build the project',
    },
    args: {
        root: {
            type: 'positional',
            required: false,
            valueHint: 'directory',
            description: 'The root directory of the project',
        },
        out: {
            type: 'string',
            required: false,
            default: 'dist',
            description: 'The output directory for the build',
            valueHint: 'directory'
        },
        minify: {
            type: 'boolean',
            default: false,
            description: 'Minify the output file',
            negativeDescription: 'Do not minify the output file'
        }
    },
    setup: async ctx => {
        if (ctx.args.root) {
            RuntimeEnvironment.setCurrentDirectory(ctx.args.root);
        }
    },
    run: async ctx => {
        const entry = path.resolve(`index.js`);

        const config = await ConfigLoader.find().then(c => c?.load());
        const modules = new ModuleLoader(config?.data.config?.modules);

        const files = await modules
            .scan()
            .then(f => f.map(file => path.relative(path.dirname(entry), file)));

        const content: string[] = [];
        const moduleVars: string[] = [];

        for (let i = 0; i < files.length; i++) {
            moduleVars.push(`await ${genDynamicImport(`./${filepathTstoJs(files[i])}`, { wrapper: false })}.then(m => ModuleLoader.setModuleFilepath(m.default || m, ${genString(files[i])}))`);
        }

        content.push(genImport('reciple', ['Runner', 'ModuleLoader']));
        content.push(genImport(`./${filepathTstoJs(path.relative(process.cwd(), config?.filepath || ''))}`, { name: '*', as: 'config' }));
        content.push(`const getModules = async () => ${genArrayFromRaw(moduleVars)};`);
        content.push(`const runner = new Runner();`);
        content.push(`await runner.load({ config });`);
        content.push(`runner.client?.modules.add(await getModules());`)
        content.push(`await runner.start();`);

        await writeFile(entry, content.join('\n'));

        await build({
            entry,
            outDir: 'dist',
            minify: ctx.args.minify,
            deps: {
                neverBundle: ['reciple', /^@reciple\//],
            },
            outputOptions: {
                codeSplitting: false
            },
            onSuccess: async () => {
                await rm(entry);
            }
        });
    }
});

function filepathTstoJs(filepath: string): string {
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
