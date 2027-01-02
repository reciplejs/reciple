import { docs } from '#lib/helpers/constants.js';
import { ReflectionKind } from 'typedoc/browser';

export async function load({ fetch, params }) {
    const versions = await docs.fetchPackage({ package: params.package, fetch });
    const documentation = versions.get(params.version);

    if (!documentation) {
        throw new Error(`Documentation for ${params.package}@${params.version} not found`);
    }

    await documentation.fetch({ fetch });

    const [kind, name] = params.slug?.split('/') ?? [];

    const kindEnum = ReflectionKind[kind?.split(' ').join('') as keyof typeof ReflectionKind];
    const reflection = typeof kindEnum === 'number' && name ? documentation.get(kindEnum, name) : null;

    return {
        documentation,
        versions: versions.keys().toArray(),
        packages: await docs.fetchPackages({ fetch }),
        kind: typeof kindEnum === 'number' ? kindEnum : null,
        name: name ?? null,
        reflection
    };
}
