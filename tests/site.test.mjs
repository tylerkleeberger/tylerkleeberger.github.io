import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const html = fs.readFileSync('index.html', 'utf8');

test('versioned assets prevent stale deployed HTML and CSS combinations', () => {
  assert.match(html, /href="styles\.css\?v=[^"]+"/);
  assert.match(html, /src="script\.js\?v=[^"]+"/);
  assert.match(html, /href="favicon\.svg\?v=[^"]+"/);
});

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

test('portfolio contains the current selected project destinations', () => {
  assert.match(html, /github\.com\/tylerkleeberger\/claude-code-engineering-system/);
  assert.match(html, /github\.com\/tylerkleeberger\/repo-context-mcp/);
  assert.match(html, /github\.com\/tylerkleeberger\/engineering-knowledge-lab/);
  assert.match(html, /tylerkleeberger\.github\.io\/workshop-decks/);
  assert.doesNotMatch(html, /github\.com\/tylerkleeberger\/groundwork/);
});

test('portfolio uses the exact portrait asset and durable role title', () => {
  assert.match(html, /src="portrait\.jpeg"/);
  assert.match(html, /Full-Stack Software/);
  assert.match(html, /AI Engineer/);
});

test('portfolio uses restrained maturity language without employer-sensitive labels', () => {
  assert.match(html, /Product system · pre-launch/);
  assert.match(html, /Direct SDK architecture/);
  assert.match(html, /Python implementation was AI-assisted/i);
  assert.doesNotMatch(html, /Active client product/i);
  assert.doesNotMatch(html, /Public proof/i);
  assert.doesNotMatch(html, /Private products and systems/i);
});

test('portfolio leads with real engineering work before selected projects', () => {
  assert.ok(html.indexOf('id="work"') < html.indexOf('id="projects"'));
  assert.match(html, /Production AI Feature Implementation/);
  assert.match(html, /15 major Angular versions/);
  assert.match(html, /Datadog\s+observability/);
  assert.equal((html.match(/class="case-card reveal"/g) ?? []).length, 8);
});

test('portfolio describes a cross-tool engineering system and full delivery lifecycle', () => {
  assert.match(html, /Claude Code, Codex, Cowork/);
  assert.match(html, /60\/30\/10 deterministic\/rule\/model split/);
  for (const stage of ['Discover', 'Define', 'Design', 'Establish', 'Build', 'Validate', 'Deploy']) {
    assert.match(html, new RegExp(`>${stage}<`));
  }
  assert.match(html, />Operate &amp; Improve</);
  assert.doesNotMatch(html, /\b3 years of software/);
});

test('portfolio carries the career arc without foregrounding software tenure', () => {
  assert.match(html, /13 years/);
  assert.match(html, /5 months/);
  assert.match(html, /Full lifecycle/);
  assert.doesNotMatch(html, /7 engagements/);
  assert.match(html, /Career transition and learning system/);
  assert.doesNotMatch(html, /Delivery scope/);
});

test('portfolio states the confidentiality boundary for enterprise work', () => {
  assert.match(html, /Selected client engagements and products/);
  assert.match(html, /Names and proprietary detail are omitted\s+to preserve confidentiality/);
  assert.doesNotMatch(html, /data-client-name|data-employer-name/);
});
