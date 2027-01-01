import { parse, valid } from "semver";

export { cn } from "cn";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & { ref?: U | null };

export function sortVersions(versions: string[], removeOldPatches: boolean = true): string[] {
    let nonSemvers = versions.filter(v => valid(v) === null).sort();
    let semvers = versions.filter(v => valid(v) !== null).map(v => parse(v)!);

    if (removeOldPatches) {
        const latestPatches = new Map<string, string>();

        for (const version of semvers) {
            const key = `${version.major}.${version.minor}`;
            const existing = latestPatches.get(key);

            if (!existing || version.patch > parse(existing)!.patch) {
                latestPatches.set(key, version.version);
            }
        }

        semvers = semvers.filter(v => latestPatches.get(`${v.major}.${v.minor}`) === v.version);
    }

    semvers.sort((a, b) => b.compare(a));

    return [...nonSemvers, ...semvers.map(v => v.toString())];
}

export function selectLatestVersion(versions: string[]): string|null {
    return sortVersions(versions)
        .filter(v => valid(v) !== null)
        .at(0) ?? null;
}
