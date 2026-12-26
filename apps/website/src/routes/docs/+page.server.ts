import { error, redirect } from '@sveltejs/kit';
import { docs } from '#lib/helpers/constants.ts';
import { resolve } from '$app/paths';
import { selectLatestVersion } from '#lib/helpers/utils.js';

export async function load({ fetch }) {
    const pkg = await docs.fetchPackages({ fetch }).then(res => res.at(0));

    if (!pkg) {
        throw error(404, 'No packages found');
    }

    const versions = await docs.fetchVersions({ package: pkg, fetch });

    if (!versions.length) {
        throw error(404, `No versions found for package ${pkg}`);
    }

    redirect(
        308,
        resolve(
            '/docs/[package]/[version]',
            {
                package: pkg,
                version: selectLatestVersion(versions) ?? 'main'
            }
        )
    );
}
