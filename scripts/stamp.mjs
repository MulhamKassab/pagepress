// Puts a content hash on the site's own file links (/styles.css?v=1a2b3c4d5e), so browsers may keep those
// files for a year and still fetch a new copy the moment the content changes. The long cache applies only to
// links with ?v= (see vercel.json). The build runs this; scripts/check.mjs fails if a stamp is out of date.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Order matters: a file is hashed only after the links inside it are stamped.
const ASSETS = ['brand/logo.svg', 'styles.css', 'consent.css', 'consent.js', 'app.js'];

// Returns the files whose stamps are out of date, as [path, new content]. Ignores CRLF, so Windows and Linux agree.
export async function staleStamps(dir = 'website') {
  const hashes = {}, stale = [];
  const stamp = text => text.replace(/(["'])\/((?:[\w-]+\/)*[\w-]+\.(?:css|js|svg))(?:\?v=[0-9a-f]*)?\1/g, (link, quote, name) => (hashes[name] ? `${quote}/${name}?v=${hashes[name]}${quote}` : link));
  for (const name of [...ASSETS, ...(await readdir(dir)).filter(file => file.endsWith('.html'))]) {
    const path = join(dir, name), before = await readFile(path, 'utf8'), after = stamp(before);
    if (after !== before) stale.push([path, after]);
    if (ASSETS.includes(name)) hashes[name] = createHash('sha256').update(after.replaceAll('\r\n', '\n')).digest('hex').slice(0, 10);
  }
  return stale;
}

export async function stampSite(dir) {
  const stale = await staleStamps(dir);
  for (const [path, content] of stale) await writeFile(path, content);
  return stale.length;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) console.log(`Stamped ${await stampSite()} website file(s).`);
