import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');

assert.equal((html.match(/<h1\b/g) ?? []).length, 1, 'exactly one h1 is required');
assert.match(html, /<main\b[^>]*\bid="main"/, 'main landmark must be the skip-link target');
assert.match(html, /<nav\s+aria-label=/, 'navigation needs an accessible name');
assert.match(html, /class="skip-link"\s+href="#main"/, 'skip link is required');
assert.doesNotMatch(html, /href=["']#["']/, 'placeholder links are not allowed');
assert.doesNotMatch(html, /target=["']_blank["'](?![^>]*rel=)/, 'new tabs require a safe rel attribute');
assert.match(css, /:focus-visible/, 'visible keyboard focus treatment is required');
assert.match(css, /prefers-reduced-motion:\s*reduce/, 'reduced-motion support is required');
assert.match(css, /min-height:\s*var\(--target\)/, 'interactive controls need the shared target size');

const definedIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(definedIds.has(match[1]), `missing in-page target: #${match[1]}`);
}

for (const match of html.matchAll(/(?:href|src)="([^":#]+)"/g)) {
  const target = match[1].split('?')[0];
  assert.ok(fs.existsSync(target), `missing local asset: ${target}`);
}

process.stdout.write('Static site structure checks passed.\n');
