import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 1080, name: '1920x1080' },
  { width: 2560, height: 1440, name: '2560x1440' },
  { width: 1366, height: 768, name: '1366x768' },
  { width: 390, height: 844, name: '390x844' },
  { width: 844, height: 390, name: '844x390' },
] as const;

async function waitArenaReady(page: import('@playwright/test').Page) {
  await page.goto('/debug/arena');
  await page.waitForFunction(() => window.__COS_ARENA?.ready === true, { timeout: 20000 });
  await page.waitForTimeout(400);
}

test.describe('GAME-02R1 layout', () => {
  for (const vp of VIEWPORTS) {
    test(`canvas fills viewport at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await waitArenaReady(page);

      const metrics = await page.evaluate(() => window.__COS_ARENA!.getLayoutMetrics());
      expect(metrics.viewportOverflow).toBe(false);
      expect(metrics.canvasWidth).toBeGreaterThan(vp.width * 0.92);
      expect(metrics.canvasHeight).toBeGreaterThan(vp.height * 0.3);

      const vis = await page.evaluate(() => window.__COS_ARENA!.getFighterVisibility());
      expect(vis.bothInView).toBe(true);

      const panelBox = await page.getByTestId('arena-debug-panel').boundingBox();
      const viewportBox = await page.getByTestId('arena-viewport').boundingBox();
      expect(panelBox && viewportBox).toBeTruthy();
      if (panelBox && viewportBox) {
        expect(panelBox.y).toBeGreaterThan(viewportBox.y + viewportBox.height - 4);
      }
    });
  }
});