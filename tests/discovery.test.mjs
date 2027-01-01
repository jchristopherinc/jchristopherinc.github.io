import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('the site publishes a sitemap and a share image', () => {
  assert.match(read('_config.yml'), /^ - jekyll-sitemap$/m); assert.ok(existsSync(new URL('../assets/share.png', import.meta.url)));
  for (const path of ['404.md', 'test.md', 'archive.html']) assert.match(read(path), /^sitemap: false$/m, path);
});
test('every tool has a title and a description for llms.txt', () => { for (const file of readdirSync(new URL('../tools/', import.meta.url))) { const head = read(`tools/${file}`).split('---')[1]; assert.match(head, /^title: ./m, file); assert.match(head, /^excerpt: "./m, file); } });
test('profiles match everywhere, and no email address is published', () => {
  for (const url of ['https://github.com/jchristopherinc', 'https://twitter.com/jchristopherinc', 'https://in.linkedin.com/in/jchristopherinc']) for (const path of ['_includes/social.html', 'contact.md', '_layouts/default.html']) assert.ok(read(path).includes(url), `${path} ${url}`);
  for (const path of ['contact.md', 'privacy.md', 'llms.txt', '_includes/social.html']) assert.doesNotMatch(read(path), /[\w.]+@[\w-]+\.\w|mailto:/, path);
});
test('the privacy page stays true: no cookies, analytics or sending', () => {
  for (const dir of ['assets/js', 'assets/tools']) for (const file of readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((name) => /\.m?js$/.test(name))) assert.doesNotMatch(read(`${dir}/${file}`), /document\.cookie|sendBeacon|XMLHttpRequest|gtag|googletagmanager|method:\s*['"]POST/i, file);
});
