#!/usr/bin/env bun
// Writes the built files of the vendored libraries from node_modules into the extension folder.
// Their versions are the dev dependencies in package.json; the pull-request checks run this and
// fail when the committed copies differ.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');

// Fuse.js ships modules only, and the pages load plain scripts: its CommonJS build gets a
// `module` of its own, and what it exports becomes the global the pages use.
const asGlobal = (name) => (source) =>
  `var ${name} = (() => {\nconst module = { exports: {} };\n${source.trimEnd()}\nreturn module.exports;\n})();\n`;

const libraries = [
  ['node_modules/fuse.js/dist/fuse.min.cjs', 'fuse.min.js', asGlobal('Fuse')],
  ['node_modules/sortablejs/Sortable.min.js', 'sortable.min.js', (source) => source],
];

for (const [from, to, build] of libraries) {
  writeFileSync(join(root, to), build(readFileSync(join(root, from), 'utf8')));
  console.log(`${from} -> ${to}`);
}
