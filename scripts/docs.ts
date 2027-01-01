import path from 'node:path';
import { resolveWorkspaces } from './utils/workspaces.js';
import { copyFile, mkdir, rm, stat } from 'node:fs/promises';

let workspaces = await resolveWorkspaces();
    workspaces = workspaces.filter(w => !w.pkg.private && !!w.pkg.scripts?.docs);

for (const workspace of workspaces) {
    const docs = path.join(workspace.root, 'docs.json');
    const out = path.join('docs', path.basename(path.dirname(docs)), 'docs.json');

    if (!(await stat(docs).catch(() => false))) continue;

    await mkdir(path.dirname(out), { recursive: true });
    await copyFile(docs, out);
    await rm(docs);
}
