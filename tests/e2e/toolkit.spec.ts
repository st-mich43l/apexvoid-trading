import { expect, test, type Page } from '@playwright/test';

const tools = [
  ['position-size', 'Position Size Calculator'],
  ['entry-zone', 'Entry Zone Planner'],
  ['atr-stop', 'ATR and Structural Stop Planner'],
  ['risk-reward', 'Risk-to-Reward Calculator'],
  ['session-clock', 'Trading Session Clock'],
  ['expectancy', 'Expectancy Lab'],
  ['pip-value', 'Pip and Tick Calculator'],
  ['drawdown', 'Drawdown Simulator'],
] as const;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return errors;
}

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const field = (page: Page, name: string) => page.locator(`[name="${name}"]`);
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

test('homepage showcases the toolkit and its call to action opens /tools', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  const showcase = page.getByTestId('toolkit-showcase');
  await expect(showcase).toBeVisible();
  await expect(showcase).toContainText('0.33');
  await showcase.getByRole('link', { name: 'Open Trading Tools' }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page).toHaveTitle('Trading Tools — ApexVoid Trading');
  for (const [slug, name] of tools) await expect(page.locator(`main a[href="/tools/${slug}"]`)).toContainText(name);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

for (const [slug, name] of tools) {
  test(`${slug} opens directly, survives refresh and fits the screen`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/tools/${slug}`);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page).toHaveTitle(`${name} — ApexVoid Trading`);
    await expect(page.getByTestId('results')).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test(`${slug} works in Vietnamese with the light theme`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.addInitScript(() => { localStorage.setItem('kb-language', 'vi'); localStorage.setItem('avt-theme', 'light'); });
    await page.goto(`/tools/${slug}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(name);
    await expect(page.getByRole('alert')).toHaveCount(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('header, footer and lesson pages lead to the tools', async ({ page }) => {
  await page.goto('/trading-bot');
  if (isMobile(page)) await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Trading Tools' }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await page.locator('footer').getByRole('link', { name: 'Trading Tools' }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await page.goto('/knowledge-base/risk-management/position-sizing');
  await page.getByRole('complementary', { name: 'Practise with the Trading Tools' }).getByRole('link', { name: /Position Size Calculator/ }).click();
  await expect(page).toHaveURL(/\/tools\/position-size$/);
});

test('an unknown tool address says so', async ({ page }) => {
  await page.goto('/tools/nothing-here');
  await expect(page.getByRole('heading', { name: 'That tool does not exist' })).toBeVisible();
});

test('position size: sizing, direction, validation and costs', async ({ page }) => {
  await page.goto('/tools/position-size');
  await expect(page.getByTestId('volume')).toHaveText('0.33 lots');
  await expect(page.getByTestId('risk')).toHaveText('99.00 USD');
  await field(page, 'commission').fill('20');
  await expect(page.getByTestId('volume')).toHaveText('0.31 lots');
  await field(page, 'commission').fill('0');
  await page.getByRole('button', { name: /Short/ }).click();
  await expect(field(page, 'stop')).toHaveValue('2343.00');
  await expect(page.getByTestId('volume')).toHaveText('0.33 lots');
  await field(page, 'stop').fill('2335');
  await expect(page.getByRole('alert')).toContainText('above every entry for a short');
  await field(page, 'stop').fill('2343');
  await field(page, 'balance').fill('100');
  await expect(page.getByRole('alert')).toContainText('No trade at this budget');
  await field(page, 'balance').fill('10000');
  await field(page, 'symbol').selectOption('EUR/USD');
  await expect(field(page, 'entry')).toHaveValue('1.0850');
  await expect(page.getByTestId('volume')).toHaveText('0.50 lots');
});

test('entry zone: ladder, partial fills, policy profile and zero-volume legs', async ({ page }) => {
  await page.goto('/tools/entry-zone');
  await expect(page.getByTestId('total-volume')).toHaveText('0.33 lots');
  await expect(page.getByTestId('weighted-entry')).toHaveText('2341.50');
  await expect(page.getByTestId('scenarios')).toContainText('49.50');
  await field(page, 'profile').selectOption('xau-standard');
  const rules = page.getByTestId('policy');
  const split = rules.getByRole('row', { name: /Volume split/ });
  await expect(split).toContainText('33/33/33');
  await expect(split).toContainText('Fail');
  await expect(rules.getByRole('row', { name: /at most \(pips\)/ })).toContainText('Pass');
  await page.getByRole('button', { name: 'Apply the profile volume split' }).click();
  await expect(field(page, 'weight-0')).toHaveValue('60');
  await expect(rules).not.toContainText('Fail');
  await field(page, 'stop').fill('2335.004');
  await expect(rules.getByRole('row', { name: /at most \(pips\)/ })).toContainText('Fail');
  await expect(page.getByTestId('results')).toContainText('Stop rounded outward to 2335.00');
  await expect(field(page, 'stop')).toHaveValue('2335.004');
  await field(page, 'balance').fill('500');
  await expect(page.getByRole('alert')).toContainText('Not executable as planned');
});

test('ATR planner: stop is placed outside structure and never tightened', async ({ page }) => {
  await page.goto('/tools/atr-stop');
  await expect(page.getByTestId('stop-price')).toHaveText('2336.75');
  await expect(page.getByTestId('volume')).toHaveText('0.30 lots');
  await expect(page.getByTestId('net-r')).toHaveText('2.46R');
  await field(page, 'maxPips').fill('20');
  await expect(page.getByTestId('results')).toContainText('Skip as planned');
  await expect(page.getByTestId('stop-price')).toHaveText('2336.75');
});

test('risk-to-reward: partial targets and costs', async ({ page }) => {
  await page.goto('/tools/risk-reward');
  await expect(page.getByTestId('net-r')).toHaveText('2.00R');
  await field(page, 'commission').fill('30');
  await expect(page.getByTestId('net-r')).toHaveText('1.73R');
  await field(page, 'share-0').fill('60');
  await expect(page.getByRole('alert')).toContainText('add up to 100%');
});

test('expectancy, pip value and drawdown match the reference figures', async ({ page }) => {
  await page.goto('/tools/expectancy');
  await expect(page.getByTestId('expectancy')).toHaveText('+0.35R');
  await expect(page.getByTestId('required-win-rate')).toHaveText('30.0%');
  await page.goto('/tools/pip-value');
  await expect(page.getByTestId('pip-value')).toHaveText('10.00 USD');
  await field(page, 'symbol').selectOption('USD/JPY');
  await expect(page.getByTestId('pip-value')).toHaveText('6.67 USD');
  await page.goto('/tools/drawdown');
  await expect(page.getByTestId('recovery')).toHaveText('+25.0%');
  await field(page, 'drawdown').fill('50');
  await expect(page.getByTestId('recovery')).toHaveText('+100.0%');
  await field(page, 'risk').fill('100');
  await expect(page.getByRole('alert')).toContainText('one loss cannot take the whole account');
});

test('session clock follows daylight saving and weekends', async ({ page }) => {
  await page.goto('/tools/session-clock');
  const table = page.getByTestId('session-table');
  const date = page.locator('#session-date');
  await field(page, 'zone').selectOption('UTC');
  await date.fill('2026-01-15');
  const inZone = (session: RegExp) => table.getByRole('row', { name: session }).getByRole('cell').last();
  await expect(inZone(/London/)).toHaveText('08:00–16:30');
  await date.fill('2026-07-15');
  await expect(inZone(/London/)).toHaveText('07:00–15:30');
  await field(page, 'zone').selectOption('Asia/Ho_Chi_Minh');
  await expect(inZone(/New York/)).toContainText('19:00–04:00 (+1)');
  await date.fill('2026-07-18');
  await field(page, 'zone').selectOption('UTC');
  await expect(page.getByText('Weekend: no session windows')).toBeVisible();
});
