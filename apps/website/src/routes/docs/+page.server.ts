import { error, redirect } from '@sveltejs/kit';
import { docs } from '#lib/helpers/constants.ts';
import { resolve } from '$app/paths';
import { selectLatestVersion } from '#lib/helpers/utils.js';

export async function load({ fetch }) {
    const packages = await docs.fetchPackages({ fetch });

    if (!packages.length) {
        throw error(404, 'No packages found');
    }

    const versions = await docs.fetchVersions({ package: packages[0], fetch });

    if (!versions.length) {
        throw error(404, `No versions found for package ${packages[0]}`);
    }

    redirect(
        308,
        resolve(
            '/docs/[package]/[version]',
            {
                package: packages[0],
                version: selectLatestVersion(versions) ?? 'main'
            }
        )
    );
}
