import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('Canvas：加载、绘制、导出、下载与异常分支', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#canvas-demo')).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#canvas-demo', kind: 'focus' });

  await page.locator('#canvas-run').click();
  const log = page.locator('#canvas-log');
  await expect(log).toHaveAttribute('data-done', 'true', { timeout: 20_000 });
  await expect(log).toContainText('emptySrc=Image source is required');
  await expect(log).toContainText('invalidSrc=Failed to load image');
  await expect(log).toContainText('loadTimeout=Image load timed out');
  await expect(log).toContainText('loadedImage=12x8');
  await expect(log).toContainText('configMissing=Image config is required');
  await expect(log).toContainText('badWidth=width must be > 0');
  await expect(log).toContainText('badHeight=height must be > 0');
  await expect(log).toContainText('badCanvas=canvasConfig must be an array');
  await expect(log).toContainText('richRender=ok');
  await expect(log).toContainText('customExport=10x20');
  await expect(log).toContainText('defaultLoader=ok');
  await expect(log).toContainText('renderToBlob=image/png|true');
  await expect(log).toContainText('dataUrl=ok');
  await expect(log).toContainText('canvasBlob=image/png|true');
  await expect(log).toContainText('blobError=Failed to export canvas');
  await expect(log).toContainText('imageCanvas=12x8');
  await expect(log).toContainText('imageResize=24x16');
  await expect(log).toContainText('imageEmpty=Image has no intrinsic size');
  await expect(log).toContainText('contextImage=Canvas 2D context is unavailable');
  await expect(log).toContainText('contextRender=Canvas 2D context is unavailable');
  await expect(log).toContainText('anchorBlob=canvas-demo.txt|noopener|blob|BODY');
  await expect(log).toContainText('anchorsAfterRemove=0');
  await expect(log).toContainText('anchorCanvas=canvas-image.png|noopener|blob|BODY');
  await expect(log).toContainText('revokedCount=2');

  const preview = page.locator('#canvas-preview');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('src', /^data:image\/png;base64,/);
  await captureStep(page, testInfo, '02-result', { selector: '#canvas-preview', kind: 'after' });

  expect(errors).toEqual([]);
});
