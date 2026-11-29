import { test, expect } from '@playwright/test';
import path from 'node:path';

const shots = path.join(process.cwd(), 'docs', 'screenshots');

test.use({ video: 'on' });

test('arena debug page loads', async ({ page }) => {
  await page.goto('/debug/arena');
  await expect(page.getByText('GAME-02 DEBUG')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Обычный удар' })).toBeVisible();
  await expect(page.getByText('Рыцарь (A)')).toBeVisible();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(shots, 'game02-arena-idle.png'), fullPage: true });
  await page.getByRole('button', { name: 'Суперудар' }).click();
  await page.waitForTimeout(3500);
  await page.screenshot({ path: path.join(shots, 'game02-super-attack.png'), fullPage: true });
});