import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const google = /googletagmanager|google-analytics|\bgtag\b|GA_MEASUREMENT_ID|_vercel\/insights/i;

test('The extension contains no analytics', async () => {
  const files = (await readdir('extension', { recursive: true })).map(name => name.replaceAll('\\', '/')).filter(name => /\.(js|html|json|css)$/.test(name) && !name.startsWith('vendor/'));
  assert.ok(files.includes('background.js') && files.includes('lib/geometry.js'));
  for (const file of files) assert.doesNotMatch(await readFile(join('extension', file), 'utf8'), google, file);
});

test('The Google Analytics ID is one constant, empty or well formed', async () => {
  const ids = [...(await readFile('website/app.js', 'utf8')).matchAll(/^const GA_MEASUREMENT_ID = '(.*)';\r?$/gm)];
  assert.equal(ids.length, 1);
  assert.match(ids[0][1], /^(G-[A-Z0-9]+)?$/);
});

test('No page loads Google directly, and the privacy text about it starts hidden', async () => {
  for (const file of (await readdir('website')).filter(name => name.endsWith('.html'))) {
    const html = await readFile(join('website', file), 'utf8');
    assert.doesNotMatch(html, /googletagmanager|google-analytics|consent\.js/i, file);
    for (const [tag] of html.matchAll(/<[^>]*data-ga-only[^>]*>/g)) assert.match(tag, / hidden>$/, file);
  }
  assert.equal((await readFile('website/privacy.html', 'utf8')).match(/data-ga-only/g).length, 2);
});

test('The Content-Security-Policy names only the Google hosts that Analytics needs', async () => {
  const { headers } = JSON.parse(await readFile('vercel.json', 'utf8'));
  const policy = headers[0].headers.find(header => header.key === 'Content-Security-Policy').value;
  assert.deepEqual(policy.match(/https?:[^\s;]+/g), ['https://www.googletagmanager.com/gtag/js', 'https://*.google-analytics.com']);
  assert.doesNotMatch(policy, /unsafe/);
});
