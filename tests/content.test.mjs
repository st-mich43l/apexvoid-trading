import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { navigation } from '../src/features/kb/content/nav.ts';
import { chartRegistry } from '../src/features/kb/content/chartRegistry.ts';
import { toolCatalog as tools } from '../src/features/tools/catalog.ts';
import { sources } from '../src/shared/research/sources.ts';
import { matrix, placeholder } from '../scripts/audit-matrix.mjs';

const root = new URL('../src/features/kb/content/', import.meta.url);
const lessons = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory())
  .flatMap(dir => readdirSync(new URL(`${dir.name}/`, root)).filter(file => file.endsWith('.mdx')).map(file => `${dir.name}/${file}`));
const read = path => readFileSync(new URL(path, root), 'utf8');
const ids = [...new Set(lessons.map(path => path.replace(/\.(en|vi)\.mdx$/, '')))].sort();
const flatten = items => items.flatMap(item => [item, ...flatten(item.children ?? [])]);
const navPaths = navigation.flatMap(section => flatten(section.items)).map(item => item.path);
const inventory = JSON.parse(readFileSync(new URL('../content-audit/inventory.json', import.meta.url), 'utf8'));
const reviewed = inventory.lessons.filter(lesson => lesson.status === 'reviewed').map(lesson => lesson.id);

test('every lesson exists in English and Vietnamese', () => {
  for (const id of ids) for (const lang of ['en', 'vi']) assert.ok(existsSync(new URL(`${id}.${lang}.mdx`, root)), `${id}.${lang}`);
});

test('navigation has unique paths and matches the lesson files', () => {
  assert.equal(new Set(navPaths).size, navPaths.length);
  assert.deepEqual(navPaths.map(path => path.replace('/knowledge-base/', '')).sort(), ids);
});

test('internal lesson and tool links resolve', () => {
  const routes = new Set(['/', '/knowledge-base', '/trading-bot', '/tools', ...tools.map(tool => tool.path), ...navPaths, ...navPaths.map(path => path.replace('/knowledge-base', ''))]);
  for (const path of lessons) for (const [, link] of read(path).matchAll(/\]\((\/[^)#\s]*)[^)]*\)/g)) assert.ok(routes.has(link), `${path}: ${link}`);
});

test('chart references exist and chart geometry is valid', () => {
  for (const path of lessons) for (const [, id] of read(path).matchAll(/chartRegistry\.(\w+)/g)) assert.ok(chartRegistry[id], `${path}: ${id}`);
  for (const [key, chart] of Object.entries(chartRegistry)) {
    assert.ok(chart.title && chart.sub, `${key} metadata`);
    assert.ok(chart.pMin < chart.pMax, `${key} range`);
    for (const [index, [open, high, low, close]] of chart.c.entries()) {
      assert.ok(high >= Math.max(open, close) && low <= Math.min(open, close), `${key} candle ${index} OHLC`);
      assert.ok(high <= chart.pMax && low >= chart.pMin, `${key} candle ${index} outside range`);
    }
    for (const annotation of chart.a) for (const price of [annotation.p, annotation.p1, annotation.p2]) {
      if (price !== undefined) assert.ok(price >= chart.pMin && price <= chart.pMax, `${key} ${annotation.t} ${price}`);
    }
  }
});

test('source registry is complete and every cited id exists', () => {
  for (const [id, source] of Object.entries(sources)) {
    assert.equal(source.id, id);
    assert.ok(source.authors && source.title && source.publication && source.note.en && source.note.vi, id);
    assert.match(source.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    if (source.checked === 'content') assert.match(source.url ?? '', /^https:\/\//, `${id} needs the page that was read`);
  }
  for (const path of lessons) for (const [, list] of read(path).matchAll(/<Sources ids=\{\[([^\]]*)\]\}/g)) {
    for (const [, id] of list.matchAll(/'([^']+)'/g)) assert.ok(sources[id], `${path}: ${id}`);
  }
});

test('the audit inventory covers each lesson pair once and the matrix is current', () => {
  assert.deepEqual(inventory.lessons.map(lesson => lesson.id).sort(), ids);
  for (const lesson of inventory.lessons) assert.equal(lesson.status === 'reviewed', lesson.checks !== null, lesson.id);
  assert.equal(readFileSync(new URL('../content-audit/MATRIX.md', import.meta.url), 'utf8'), matrix(), 'run node scripts/audit-matrix.mjs');
});

const all = (text, pattern) => [...text.matchAll(pattern)].map(match => match[0]);

test('reviewed lessons carry verified sources and checks, and both languages agree', () => {
  assert.ok(reviewed.length > 0);
  for (const id of reviewed) {
    const [en, vi] = ['en', 'vi'].map(lang => read(`${id}.${lang}.mdx`));
    for (const text of [en, vi]) {
      assert.doesNotMatch(text, placeholder, id);
      assert.match(text, /<Sources ids=/, id);
      assert.match(text, /<Quiz\b/, id);
    }
    for (const [label, pattern] of [
      ['sources', /<Sources ids=\{\[[^\]]*\]\}/g], ['evidence labels', /<Evidence kind="\w+"/g], ['quiz answers', /isCorrect: (true|false)/g],
      ['diagram prices', /\{ kind: '\w+', price: [\d.]+/g], ['widgets', /<(PositionSizer|ScaleInPlanner|BreakevenCurve|ExpectancyLab|DrawdownAsymmetry|AnnotatedChart)\b/g],
    ]) assert.deepEqual(all(vi, pattern), all(en, pattern), `${id} ${label}`);
    // Same figures in both languages, in the same format.
    const figures = text => [...new Set(all(text.replace(/\]\([^)]*\)/g, ']'), /\d+(?:,\d{3})*\.\d+%?|\$\d+(?:,\d{3})*|\d+(?:\.\d+)?%/g))].sort();
    assert.deepEqual(figures(vi), figures(en), `${id} figures`);
  }
});
