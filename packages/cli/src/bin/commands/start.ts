import { defineCommand } from 'citty';

export default defineCommand({
    meta: {
        name: 'start',
        description: 'Runs the reciple bot'
    },
    args: {
        root: {
            type: 'positional',
            required: false,
            valueHint: 'directory',
            description: 'The root directory of the project',
        },
        token: {
            type: 'string',
            alias: 't',
            required: false,
            description: 'The Discord bot token'
        }
    },
    run: ctx => {
        console.log(ctx);
    }
});
