import type { TypedocManager } from './TypedocManager.svelte';
import { Comment, FileRegistry, setTranslations, type JSONOutput, type ProjectReflection } from "typedoc/browser";
import translations from "typedoc/browser/en";

setTranslations(translations);

export class Documentation {
    public manager: TypedocManager;
    public name: string;
    public version: string;
    public file: string;

    public data: JSONOutput.ProjectReflection|null = null;
    public project: ProjectReflection|null = null;

    get readme(): string|null {
        return this.project?.readme ? Comment.combineDisplayParts(this.project.readme) : null;
    }

    public constructor(options: Documentation.Options) {
        this.manager = options.manager;
        this.name = options.name;
        this.version = options.version;
        this.file = options.file;
    }

    public async fetch(options?: { force?: boolean } & Documentation.FetchOptions): Promise<this> {
        if (this.data && this.project && !options?.force) {
            return this;
        }

        const src = `https://raw.githubusercontent.com/${this.manager.repository.owner}/${this.manager.repository.name}/${this.manager.repository.branch ?? 'main'}/${this.manager.repository.path ?? ''}/${this.file}`;
        const fetch = options?.fetch ?? globalThis.fetch;
        const response = await fetch(src);

        if (!response.ok) {
            throw new Error(`Failed to fetch documentation for ${this.name}@${this.version}: ${response.status} ${response.statusText}`);
        }

        this.data = await response.json();
        this.project = this.manager.deserializer.reviveProject(
            this.name,
            this.data!,
            {
                projectRoot: '/',
                registry: new FileRegistry()
            }
        );

        return this;
    }
}

export namespace Documentation {
    export interface Options {
        manager: TypedocManager;
        name: string;
        version: string;
        file: string;
    }

    export interface FetchOptions {
        fetch?: typeof globalThis.fetch;
    }
}
