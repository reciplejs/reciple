import { defineCommand } from 'citty';
import { detectPackageManager, packageManagers } from 'nypm';
import { ProjectTemplate } from '../../structures/templates/ProjectTemplate.js';
import { existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { cancel, log } from '@clack/prompts';
import { NotAnError } from '../../structures/utils/NotAnError.js';

export default defineCommand({
    meta: {
        name: 'create',
        description: 'Create a new project',
    },
    args: {
        root: {
            type: 'positional',
            required: false,
            description: 'The root directory for the new project'
        },
        default: {
            type: 'boolean',
            alias: 'D',
            description: 'Use the default configuration'
        },
        token: {
            type: 'string',
            alias: 't',
            description: 'The token to use for bot authentication',
        },
        typescript: {
            type: 'boolean',
            alias: 'T',
            description: 'Use TypeScript for this project',
            negativeDescription: 'Do not use TypeScript for this project'
        },
        packageManager: {
            type: 'enum',
            alias: 'P',
            options: packageManagers.map(p => p.name),
            description: 'The package manager to use for this project',
        },
        install: {
            type: 'boolean',
            alias: 'i',
            description: 'Install the dependencies for this project'
        }
    },
    run: async ctx => {
        if (ctx.args.root) {
            if (!existsSync(ctx.args.root)) {
                await mkdir(ctx.args.root, { recursive: true });
            } else if (await stat(ctx.args.root).then(s => !s.isDirectory())) {
                log.error(`The path ${ctx.args.root} already exists and is not a directory.`);
                return;
            }
        }

        const builder = new ProjectTemplate({
            token: ctx.args.token,
            directory: ctx.args.root,
            isInstall: ctx.args.install,
            isDefault: ctx.args.default,
            isTypescript: ctx.args.typescript,
            packageManager: ctx.args.packageManager ?? await detectPackageManager(process.cwd()).then(p => p?.name ?? 'npm')
        });

        try {
            if (!ctx.args.default && !await builder.ask()) {
                return;
            }

            await builder.copyFiles();
            await builder.createPackageJSON();
            await builder.createModules();
        } catch (error) {
            if (error instanceof NotAnError) {
                cancel(error.message);
            } else {
                throw error;
            }
        }
    }
});
