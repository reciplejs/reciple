import { Documentation } from './Documentation';
import pathe from "pathe";
import { SvelteMap } from 'svelte/reactivity';
import { ConsoleLogger, Deserializer } from 'typedoc/browser';
import { sortVersions } from '../helpers/utils';

export class TypedocManager {
    public repository: TypedocManager.Options["repository"];
    public filter?: TypedocManager.Options["filter"];

    public packages: SvelteMap<string, SvelteMap<string, Documentation>> = new SvelteMap();
    public logger: ConsoleLogger = new ConsoleLogger();
    public deserializer: Deserializer = new Deserializer(this.logger);

    public constructor(options: TypedocManager.Options) {
        this.repository = options.repository;
        this.filter = options.filter;
    }

    public async fetch(options?: TypedocManager.FetchOptions): Promise<this> {
        const fetch = options?.fetch ?? globalThis.fetch;
        const response = await fetch(
            `https://ungh.cc/repos/${this.repository.owner}/${this.repository.name}/files/${this.repository.branch ?? 'main'}/${this.repository.path ?? ''}`,
            {
                headers: {
                    'Accept': 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Failed to fetch packages for ${this.repository.owner}/${this.repository.name}: ${response.status} ${response.statusText}`);
        }

        const data: TypedocManager.APIResponse = await response.json();
        const packages: Set<string> = new Set(this.packages.keys()); 

        for (const file of data.files) {
            if (this.filter && !this.filter(file)) continue;

            const name = pathe.basename(pathe.dirname(file.path));
            const version = pathe.basename(file.path, '.json');

            const versions = this.packages.getOrInsert(name, new SvelteMap<string, Documentation>());
            const doc = new Documentation({
                manager: this,
                name,
                version,
                file: file.path
            });

            versions.set(version, doc);
            packages.add(name);
        }

        const notFetched = this.packages.keys().filter((name) => !packages.has(name));

        for (const name of notFetched) {
            this.packages.delete(name);
        }

        for (const [name, versions] of this.packages) {
            const sorted = new SvelteMap<string, Documentation>();

            for (const version of sortVersions(versions.keys().toArray())) {
                sorted.set(version, versions.get(version)!);
            }

            this.packages.set(name, sorted);
        }

        return this;
    }

    public async fetchPackage(options: { package: string; } & TypedocManager.FetchOptions): Promise<SvelteMap<string, Documentation>> {
        return this.packages.get(options.package) ?? ((await this.fetch(options)).fetchPackage(options));
    }

    public async fetchPackages(options?: TypedocManager.FetchOptions): Promise<string[]> {
        return this.packages.size
            ? this.packages.keys().toArray()
            : (await this.fetch(options)).fetchPackages(options);
    }

    public async fetchVersions(options: { package: string } & TypedocManager.FetchOptions): Promise<string[]> {
        return (await this.fetchPackage(options)).keys().toArray();
    }
}

export namespace TypedocManager {
    export interface Options {
        repository: {
            owner: string;
            name: string;
            branch?: string;
            path?: string;
        };
        filter?: (file: APIResponse["files"][number]) => boolean;
    }

    export interface APIResponse {
        meta: {
            sha: string;
        };
        files: {
            path: string;
            mode: string;
            sha: string;
            size: number;
        }[];
    }

    export interface FetchOptions {
        fetch?: typeof globalThis.fetch;
    }
}
