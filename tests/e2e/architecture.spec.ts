import { expect, test } from '@playwright/test';

for (const lang of ['en', 'vi'] as const) {
  for (const theme of ['dark', 'light'] as const) {
    test(`architecture diagram fits its text and the page (${lang}, ${theme})`, async ({ page }) => {
      await page.addInitScript(([l, t]) => {
        localStorage.setItem('kb-language', l);
        localStorage.setItem('avt-theme', t);
      }, [lang, theme]);
      await page.goto('/trading-bot');
      const svg = page.locator('.av-arch-svg:visible');
      await expect(svg).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      const spilled = await svg.evaluate((element) =>
        [...element.querySelectorAll<SVGGElement>('.av-arch-node')].flatMap((node) => {
          const box = node.querySelector<SVGPathElement>('.av-arch-shape')!.getBBox();
          return [...node.querySelectorAll('text')]
            .filter((text) => {
              const bounds = text.getBBox();
              return bounds.x < box.x + 4 || bounds.x + bounds.width > box.x + box.width - 4;
            })
            .map((text) => `${node.dataset.node}: ${text.textContent}`);
        }),
      );
      expect(spilled).toEqual([]);
    });
  }
}
