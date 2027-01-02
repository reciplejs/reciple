import { Format } from '@reciple/utils';
import { stripVTControlCharacters, styleText } from 'node:util';
import type { Precondition } from '../Precondition.js';

export class RecipleError extends Error {
    get cleanStack() {
        return this.stack && stripVTControlCharacters(this.stack)
    }

    public constructor(options: RecipleError.Options|string) {
        options = typeof options === 'string' ? { message: options } : options;

        super(options.message, options);

        this.name = styleText(['red', 'bold'], options.name ?? 'RecipleError');
    }

    public toString() {
        return stripVTControlCharacters(super.toString());
    }

    public static fromArray(errors: Error[]) {
        if (errors.length === 1) return errors[0];
        return new RecipleError(RecipleError.Code.MultipleErrors(errors));
    }
}

export namespace RecipleError {
    export interface Options {
        name?: string;
        message: string;
        cause?: unknown;
    }

    function defineError(options: Options): Options {
        return options;
    }

    export const Code = {
        MultipleErrors: (errors: Error[]) => defineError({
            name: 'MultipleErrors',
            message: `${errors.length} ${Format.plural(errors.length, 'error', 'errors')} occurred.`,
            cause: errors.length === 1 ? errors[0] : errors
        }),
        NotImplemented: (feature?: string) => defineError({
            name: 'NotImplemented',
            message: feature ? `The feature "${feature}" is not implemented.` : 'This feature is not implemented.'
        }),
        ClientNotReady: () => defineError({
            name: 'ClientNotReady',
            message: 'The client is not ready.'
        }),
        CommandExecuteError: (name: string, error: unknown) => defineError({
            name: 'CommandExecuteError',
            message: `An error occurred while executing the command "${name}".`,
            cause: error
        }),
        CommandsRegisterError: (cause: unknown) => defineError({
            name: 'CommandsRegisterError',
            message: `An error occurred while registering the commands.`,
            cause
        }),
        CommandPreconditionError: (name: string, precondition: Precondition, error: unknown) => defineError({
            name: 'CommandPreconditionError',
            message: `An error occurred while executing the precondition "${precondition.id}" for the command "${name}".`,
            cause: error
        })
    } as const;
}
