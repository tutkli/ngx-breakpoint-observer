import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

/**
 * Prints the changelog section of a tag. Fails when the tag does not match the
 * version of the library or the changelog has no notes for it.
 */
function releaseNotes(tag) {
  const { version } = JSON.parse(
    read('libs/ngx-breakpoint-observer/package.json')
  );
  if (tag !== `v${version}`) {
    throw new Error(`Tag ${tag} does not match package version ${version}`);
  }

  const lines = read('CHANGELOG.md').split(/\r?\n/);
  const start = lines.findIndex(line => line.startsWith(`## [${version}]`));
  if (start === -1) throw new Error(`CHANGELOG.md has no section ${version}`);

  const length = lines
    .slice(start + 1)
    .findIndex(line => /^(## |\[[^\]]+\]: )/.test(line));
  const end = length === -1 ? lines.length : start + 1 + length;
  const notes = lines
    .slice(start + 1, end)
    .join('\n')
    .trim();
  if (!notes) throw new Error(`CHANGELOG.md section ${version} is empty`);

  return notes;
}

console.log(releaseNotes(process.argv[2]));
