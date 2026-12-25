// Writes the list of files that "Take it offline" saves: this site as built, plus the projects in other repositories.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const projects = JSON.parse(readFileSync('src/content/offline.json', 'utf8'));
const skip = /^\/(img\/(share|icon)|font\/LICENSE|sw\.js|offline\.json|manifest)|\.pdf$|\/(README\.md|LICENSE|FONT-LICENSE|package\.json|share\.jpg|test\/.*)$/;
const walk = (dir) => readdirSync(join('dist', dir)).flatMap((f) => (statSync(join('dist', dir, f)).isDirectory() ? walk(`${dir}${f}/`) : [`${dir}${f}`]));
const own = walk('/').filter((f) => !skip.test(f)).map((f) => f.replace(/index\.html$/, ''));
writeFileSync('dist/offline.json', JSON.stringify({ mb: projects.mb, files: [...own, ...projects.files] }));
console.log(`${own.length} files here and ${projects.files.length} in the projects`);
