import { test, expect } from '@playwright/test';

const SCENARIOS = [
  'Обычный удар',
  'Мощный удар',
  'Суперудар',
  'Успешная защита',
  'Получение урона',
  'Взаимная атака / защита',
  'Победа',
  'Поражение',
] as const;

test.beforeEach(async ({ page }) => {
  await page.goto('/debug/arena');
  await page.waitForFunction(() => window.__COS_ARENA?.ready === true, { timeout: 20000 });
});

test('all eight combat scenarios run without freeze', async ({ page }) => {
  for (const label of SCENARIOS) {
    const btn = page.getByRole('button', { name: label });
    await expect(btn).toBeEnabled();
    await btn.click();
    await page.waitForTimeout(2200);
    const vis = await page.evaluate(() => window.__COS_ARENA!.getFighterVisibility());
    expect(vis.bothInView).toBe(true);
  }
  await page.getByRole('button', { name: 'Сброс сцены' }).click();
  await page.waitForTimeout(1200);
});