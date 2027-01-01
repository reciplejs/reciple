import { error, redirect } from '@sveltejs/kit';
import { docs } from '#lib/helpers/constants.ts';
import { resolve } from '$app/paths';
import { selectLatestVersion } from '#lib/helpers/utils.js';

export async function load({ fetch, params }) {
    const pkg = await docs.fetchPackage({ package: params.package, fetch });

    if (!pkg.size) {
        throw error(404, `No versions found for package ${params.package}`);
    }

    redirect(
        308,
        resolve(
            '/docs/[package]/[version]',
            {
                package: params.package,
                version: selectLatestVersion(pkg.keys().toArray()) ?? 'main'
            }
        )
    );
}
