import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const html = fs.readFileSync('index.html', 'utf8');

test('heading hierarchy does not skip levels', () => {
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((match) => Number(match[1]));
  assert.equal(levels[0], 1);
  for (let index = 1; index < levels.length; index += 1) {
    assert.ok(levels[index] - levels[index - 1] <= 1, `heading jumps from h${levels[index - 1]} to h${levels[index]}`);
  }
});

test('every section with a heading references it', () => {
  const sections = [...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)];
  for (const [, attributes, body] of sections) {
    const labelledBy = attributes.match(/aria-labelledby="([^"]+)"/)?.[1];
    if (!labelledBy) continue;
    assert.match(body, new RegExp(`id="${labelledBy}"`));
  }
});

test('all email links identify the address', () => {
  const links = [...html.matchAll(/<a\b[^>]*href="mailto:([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.ok(links.length > 0);
  for (const [, address, label] of links) {
    const plainLabel = label.replace(/<[^>]+>/g, '').trim();
    assert.ok(plainLabel.includes(address) || plainLabel === 'Contact');
  }
});

test('portfolio contains the public artifact destinations', () => {
  assert.match(html, /github\.com\/tylerkleeberger\/claude-code-engineering-system/);
  assert.match(html, /github\.com\/tylerkleeberger\/repo-context-mcp/);
  assert.match(html, /github\.com\/tylerkleeberger\/engineering-knowledge-lab/);
  assert.match(html, /tylerkleeberger\.github\.io\/workshop-decks/);
});

test('portfolio labels private and pre-launch work accurately', () => {
  assert.match(html, /SELECTED PRIVATE WORK · ARCHITECTURE ONLY/);
  assert.match(html, /PERSONAL PRODUCT · PRIVATE · PRE-LAUNCH/);
  assert.match(html, /zero public users/);
  assert.match(html, /learning (system|experiment)/i);
  assert.match(html, /PRIVATE FRAMEWORK PROTOTYPE/);
  assert.match(html, /PRIVATE ENGAGEMENT-SYSTEM PROTOTYPE/);
  assert.doesNotMatch(html, />Groundwork</);
});

test('portfolio does not identify protected clients or excluded systems', () => {
  const protectedIdentifiers = [
    'RestoreUnited',
    'Reachwell',
    'Payzer',
    'GoCarrera',
    'Timebug',
    'Find Your Fit',
    'FindYourFit',
    'briebug-signal-monitoring',
  ];

  for (const identifier of protectedIdentifiers) {
    assert.doesNotMatch(html, new RegExp(identifier, 'i'));
  }
});
