import { ScrollTextIcon, type Icon } from '@lucide/svelte';
import type { TypedocManager } from './TypedocManager.svelte';
import { Comment, FileRegistry, ReflectionKind, setTranslations, type DeclarationReflection, type JSONOutput, type ProjectReflection, type Reflection } from "typedoc/browser";
import translations from "typedoc/browser/en";
import { resolve } from '$app/paths';
import type { Component } from 'svelte';
import { reflectionKindIcons } from '../helpers/constants';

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

    public get classes(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Class) ?? [];
    }

    public get namespaces(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Namespace) ?? [];
    }

    public get interfaces(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Interface) ?? [];
    }

    public get functions(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Function) ?? [];
    }

    public get enums(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Enum) ?? [];
    }

    public get typeAliases(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.TypeAlias) ?? [];
    }

    public get variables(): Reflection[] {
        return this.project?.getReflectionsByKind(ReflectionKind.Variable) ?? [];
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

    public get(kind: ReflectionKind, name: string): DeclarationReflection|null {
        const reflection = this.project
            ?.getReflectionsByKind(kind)
            .find(reflection => reflection.getFriendlyFullName() === name) ?? null;

        return reflection?.isDeclaration() ? reflection : null;
    }

    public get sidebarMenus(): Documentation.SidebarGroupMenu[] {
        const menus: Documentation.SidebarGroupMenu[] = [];

        if (this.project?.readme) {
            menus.push({
                label: 'Readme',
                icon: ScrollTextIcon,
                open: true,
                items: [
                    {
                        label: 'Readme',
                        href: resolve('/docs/[package]/[version]', {
                            package: this.name,
                            version: this.version
                        })
                    }
                ]
            });
        }

        if (this.classes.length > 0) {
            menus.push({
                label: 'Classes',
                icon: reflectionKindIcons[ReflectionKind.Class],
                open: true,
                items: this.classes.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.interfaces.length > 0) {
            menus.push({
                label: 'Interfaces',
                icon: reflectionKindIcons[ReflectionKind.Interface],
                open: true,
                items: this.interfaces.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.functions.length > 0) {
            menus.push({
                label: 'Functions',
                icon: reflectionKindIcons[ReflectionKind.Function],
                open: true,
                items: this.functions.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.variables.length > 0) {
            menus.push({
                label: 'Variables',
                icon: reflectionKindIcons[ReflectionKind.Variable],
                open: true,
                items: this.variables.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.typeAliases.length > 0) {
            menus.push({
                label: 'Type Aliases',
                icon: reflectionKindIcons[ReflectionKind.TypeAlias],
                open: true,
                items: this.typeAliases.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.enums.length > 0) {
            menus.push({
                label: 'Enums',
                icon: reflectionKindIcons[ReflectionKind.Enum],
                open: true,
                items: this.enums.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        if (this.namespaces.length > 0) {
            menus.push({
                label: 'Namespaces',
                icon: reflectionKindIcons[ReflectionKind.Namespace],
                open: true,
                items: this.namespaces.map(i => ({
                    label: i.getFriendlyFullName(),
                    href: resolve('/docs/[package]/[version]/[...slug]', {
                        package: this.name,
                        version: this.version,
                        slug: Documentation.toPathname(i)
                    })
                }))
            });
        }

        return menus;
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

    export interface SidebarGroup {
        label?: string;
        items: SidebarGroupMenu[];
    }

    export interface SidebarGroupMenu {
        label?: string;
        icon?: Component<Icon>;
        open?: boolean;
        items: SidebarGroupMenuItem[];
    }

    export interface SidebarGroupMenuItem {
        label: string;
        href: string;
    }

    export function toPathname(ref: Reflection): string {
        const kind = ReflectionKind[ref.kind];
        const name = ref.getFriendlyFullName();
        return `${kind}/${name}`;
    }
}
