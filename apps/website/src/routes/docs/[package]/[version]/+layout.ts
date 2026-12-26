import { docs } from '#lib/helpers/constants.js';

export async function load({ fetch, params }) {
    const versions = await docs.fetchPackage({ package: params.package, fetch });
    const documentation = versions.get(params.version);

    if (!documentation) {
        throw new Error(`Documentation for ${params.package}@${params.version} not found`);
    }

    await documentation.fetch({ fetch });

    return {
        documentation,
        versions: versions.keys().toArray(),
        packages: await docs.fetchPackages({ fetch })
    };
}
