import { error } from '@sveltejs/kit';

export async function load({ parent }) {
    const data = await parent();

    if (!data.reflection || !data.kind || !data.name) {
        throw error(404, 'Documentation target not found');
    }

    return {
        reflection: data.reflection,
        kind: data.kind,
        name: data.name
    };
}
