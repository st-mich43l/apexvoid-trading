import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const navSource = readFileSync(join(root, 'src/features/kb/content/nav.ts'), 'utf8');
const routePaths = [...navSource.matchAll(/path: '(\/knowledge-base\/[^']+)'/g)].map((match) => match[1]);
const mdxFiles = readdirSync(join(root, 'src/features/kb/content'), { recursive: true }).filter((file) => file.endsWith('.mdx'));

test('registered lesson paths are unique and have English and Vietnamese content', () => {
  assert.ok(routePaths.length > 0);
  assert.equal(new Set(routePaths).size, routePaths.length);
  for (const path of routePaths) {
    const [, category, lesson] = path.match(/^\/knowledge-base\/([^/]+)\/([^/]+)$/) ?? [];
    assert.ok(category && lesson, `invalid canonical route: ${path}`);
    for (const language of ['en', 'vi']) {
      assert.ok(mdxFiles.includes(`${category}/${lesson}.${language}.mdx`), `missing ${language} MDX for ${path}`);
    }
  }
});

test('every internal MDX lesson link points to a registered canonical route', () => {
  const registered = new Set(routePaths);
  const references = [];
  for (const file of mdxFiles) {
    const text = readFileSync(join(root, 'src/features/kb/content', file), 'utf8');
    for (const [, target] of text.matchAll(/\]\((\/knowledge-base\/[^)#\s]+)(?:#[^)]*)?\)/g)) references.push({ file, target });
  }
  assert.ok(references.length > 0, 'expected internal MDX links');
  for (const { file, target } of references) assert.ok(registered.has(target), `${file} links to unknown route ${target}`);
});

test('legacy redirects replace history and preserve query and hash', () => {
  const app = readFileSync(join(root, 'src/App.tsx'), 'utf8');
  assert.match(app, /item\.path === `\/knowledge-base\/\$\{category\}\/\$\{lesson\}`/);
  assert.match(app, /search: location\.search, hash: location\.hash/);
  assert.match(app, /<Navigate to=\{\{ pathname: match\.path, search: location\.search, hash: location\.hash \}\} replace \/>/);
});

test('sitemap lists each registered lesson and platform landing route', () => {
  const xml = readFileSync(join(root, 'public/sitemap.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>https:\/\/trading\.apexvoid\.net([^<]*)<\/loc>/g)].map((match) => match[1]);
  for (const path of ['/', '/knowledge-base', '/trading-bot', ...routePaths]) assert.ok(urls.includes(path), `sitemap is missing ${path}`);
  assert.equal(new Set(urls).size, urls.length, 'sitemap contains duplicate URLs');
  assert.match(readFileSync(join(root, 'nginx.conf'), 'utf8'), /try_files \$uri \$uri\/ \/index\.html/);
});

test('theme and language preferences persist across feature routes', () => {
  assert.match(readFileSync(join(root, 'src/shared/contexts/ThemeContext.tsx'), 'utf8'), /localStorage\.getItem\('avt-theme'\)/);
  assert.match(readFileSync(join(root, 'src/shared/contexts/LanguageContext.tsx'), 'utf8'), /localStorage\.getItem\('kb-language'\)/);
});


test('ApexVoid mark preserves the reference geometry and theme gradients', () => {
  const light = readFileSync(join(root, 'public/brand/apexvoid-mark-light.svg'), 'utf8');
  const dark = readFileSync(join(root, 'public/brand/apexvoid-mark-dark.svg'), 'utf8');
  for (const mark of [light, dark]) {
    assert.ok(mark.includes('viewBox="-8 -8 888 524"'));
    assert.ok(mark.includes('M567 267L564 267'));
    assert.ok(mark.includes('M872 95L785 112'));
    assert.ok(mark.includes('fill="url(#purple)"'));
  }
  assert.equal(light.match(/<path[^>]* d="([^"]+)"/)?.[1], dark.match(/<path[^>]* d="([^"]+)"/)?.[1]);
  assert.ok(light.includes('#5B21B6'));
  assert.ok(dark.includes('#A855F7'));
  const logo = readFileSync(join(root, 'src/shared/components/ApexVoidLogo.tsx'), 'utf8');
  assert.ok(logo.includes('888 / 524'));
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('/favicon.svg?v=0.2.2'));
  assert.ok(!html.includes('/favicon-32.png'));
});

test('architecture drawing is complete, localized and keeps arrows off components', async () => {
  const { nodes, links, steps, layouts } = await import('../src/features/trading-bot/architecture/model.ts');
  const { routePoints } = await import('../src/features/trading-bot/architecture/geometry.ts');
  const ids = nodes.map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(links.map((link) => link.id)).size, links.length);
  for (const text of [...nodes.flatMap((node) => [node.name, node.role, ...node.lines]), ...links.map((link) => link.label), ...steps]) {
    assert.ok(text.length === 2 && text.every((value) => value.trim()), 'every string needs English and Vietnamese');
  }
  steps.forEach((_, index) => assert.ok(links.some((link) => link.step === index + 1), `step ${index + 1} has no connection`));
  for (const [name, layout] of Object.entries(layouts)) {
    assert.deepEqual(Object.keys(layout.boxes).sort(), [...ids].sort(), name);
    for (const link of links) {
      const route = layout.routes[link.id];
      assert.ok(route && ids.includes(link.from) && ids.includes(link.to), `${name}: ${link.id}`);
      const points = routePoints(route, layout.boxes[link.from], layout.boxes[link.to]);
      for (let i = 1; i < points.length; i++) {
        const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
        assert.ok(ax === bx || ay === by, `${name}: ${link.id} is not right-angled`);
        for (const [id, [x, y, w, h]] of Object.entries(layout.boxes)) {
          const crosses = Math.max(ax, bx) > x && Math.min(ax, bx) < x + w && Math.max(ay, by) > y && Math.min(ay, by) < y + h;
          assert.ok(!crosses, `${name}: ${link.id} runs through ${id}`);
        }
      }
    }
  }
});
