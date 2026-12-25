import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const path of ['/', '/system/', '/memo/'])
  test(`${path} has no errors, accessibility faults or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForTimeout(1500);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

test('the headline fits the page', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1500);
  expect(await page.locator('.poster').evaluate((p) => p.scrollWidth - p.clientWidth)).toBeLessThanOrEqual(1);
});

test('a field shows only its projects', async ({ page }) => {
  await page.goto('/');
  await page.locator('.all .pick button', { hasText: 'Fintech' }).click();
  await expect(page.locator('.tile[data-f]:visible')).toHaveCount(7);
  await expect(page.locator('#count')).toHaveText('7 projects shown');
});

test('search works from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no shortcut');
  await page.goto('/');
  await page.waitForTimeout(500);
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'Search projects' });
  await expect(box).toBeFocused();
  await box.fill('recall hospital');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  // Opening it again has to work the same way.
  await page.keyboard.press('Control+k');
  await expect(box).toBeFocused();
});

test('notes open from a tile and close again', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Notes on Import Check' }).last().click();
  const notes = page.getByRole('dialog', { name: 'Notes on Import Check' });
  await expect(notes.getByText('A blocked row beats a wrong row.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await notes.getByRole('button', { name: 'Close' }).click();
  await expect(notes).toBeHidden();
});
