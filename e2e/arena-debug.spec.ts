import { test, expect } from '@playwright/test';
import path from 'node:path';

const shots = path.join(process.cwd(), 'docs', 'screenshots');

test('arena idle screenshot after animations ready', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/debug/arena');
  await page.waitForFunction(() => window.__COS_ARENA?.ready === true, { timeout: 20000 });
  await page.waitForTimeout(1200);

  const vis = await page.evaluate(() => window.__COS_ARENA!.getFighterVisibility());
  expect(vis.bothInView).toBe(true);
  const layout = await page.evaluate(() => window.__COS_ARENA!.getLayoutMetrics());
  expect(layout.viewportOverflow).toBe(false);

  const viewport = page.getByTestId('arena-viewport');
  await viewport.screenshot({ path: path.join(shots, 'game02r1-arena-idle-1080p.png') });

  await page.getByRole('button', { name: 'Суперудар' }).click();
  await page.waitForTimeout(2800);
  await viewport.screenshot({ path: path.join(shots, 'game02r1-super-1080p.png') });
});