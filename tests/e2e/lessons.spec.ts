import { expect, test } from '@playwright/test';

const lessons = ['why-risk-is-everything', 'position-sizing', 'scaling-into-a-zone', 'breakeven-math', 'drawdown-recovery', 'expectancy', 'risk-of-ruin-and-streaks', 'trade-management-and-stops', 'the-risk-checklist'];

for (const lang of ['en', 'vi'] as const) {
  for (const slug of lessons) {
    test(`${slug} renders in ${lang} with references and no overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.addInitScript(value => localStorage.setItem('kb-language', value), lang);
      await page.goto(`/knowledge-base/risk-management/${slug}`);
      await expect(page.getByRole('heading', { name: lang === 'en' ? 'References' : 'Tài liệu tham khảo' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test('a quiz explains a wrong answer and can be retried', async ({ page }) => {
  await page.goto('/knowledge-base/risk-management/drawdown-recovery');
  const options = page.getByTestId('quiz-options');
  await options.getByRole('button', { name: '30%' }).click();
  await expect(page.getByRole('status')).toContainText('Not quite.');
  await expect(options.getByRole('button', { name: '42.9%' })).toBeDisabled();
  await page.getByRole('button', { name: 'Try again' }).click();
  await options.getByRole('button', { name: '42.9%' }).click();
  await expect(page.getByRole('status')).toContainText('Correct.');
});

test('the ladder widget states when a partial fill loss applies, in Vietnamese', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kb-language', 'vi'));
  await page.goto('/knowledge-base/risk-management/scaling-into-a-zone');
  await expect(page.getByRole('heading', { name: 'Công cụ lập bậc thang lệnh limit' })).toBeVisible();
  await expect(page.getByText('Giá phải đi qua mọi bậc mới tới được stop')).toBeVisible();
});

test('step numbers sit beside the text and table cells do not split values', async ({ page }) => {
  await page.goto('/knowledge-base/risk-management/scaling-into-a-zone');
  const step = page.locator('main ol li').filter({ hasText: 'Place one stop' });
  expect(await step.evaluate(element => parseFloat(getComputedStyle(element).paddingLeft))).toBeGreaterThanOrEqual(36);
  const cell = page.locator('main table td').filter({ hasText: /^2660\.00$/ }).first();
  // A single line top means the price did not wrap (a wrapper element adds a second rect on the same line).
  expect(await cell.evaluate(element => { const range = document.createRange(); range.selectNodeContents(element); return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size; })).toBe(1);
});
