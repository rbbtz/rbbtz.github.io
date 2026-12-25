import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// The nine projects that live in this repository.
const HERE = ['real-date', 'sign-off', 'what-moved', 'stop-list', 'set-the-bar', 'seen-before', 'plain-text', 'still-standing', 'color-trade'];

for (const path of ['/', '/all/', '/system/', '/memo/', ...HERE.map((id) => `/${id}/`)])
  test(`${path} has no errors, accessibility faults or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForTimeout(1500);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

test('the home page tools answer when someone changes them', async ({ page }) => {
  await page.goto('/');
  await page.locator('#works').fill('600');
  await expect(page.locator('#p-records .big')).toHaveText('80 hours');
  for (const name of ['No gaps or repeats', 'App shows the same']) await page.getByRole('button', { name }).click();
  await expect(page.locator('.call')).toContainText('Ready to demo');
  await page.locator('#late').fill('4');
  await expect(page.locator('#p-courses .big')).toHaveText('On time');
  await page.locator('#late').fill('5');
  await expect(page.locator('#p-courses .big')).toHaveText('1 day late');
  await page.getByRole('button', { name: 'Titles' }).click();
  await expect(page.locator('#p-audit .big')).toHaveText('28,653');
});

test('the home page fits the smallest phones and shows every picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const img of await page.locator('#six img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
});

test('an old link to the full list still works', async ({ page }) => {
  await page.goto('/#all');
  await expect(page).toHaveURL(/\/all\/$/);
});

test('the headline fits the page', async ({ page }) => {
  await page.goto('/all/');
  await page.waitForTimeout(1500);
  expect(await page.locator('.poster').evaluate((p) => p.scrollWidth - p.clientWidth)).toBeLessThanOrEqual(1);
});

test('a field shows only its projects', async ({ page }) => {
  await page.goto('/all/');
  await page.locator('.all .pick button', { hasText: 'Fintech' }).click();
  await expect(page.locator('.tile[data-f]:visible')).toHaveCount(9);
  await expect(page.locator('#count')).toHaveText('9 projects shown');
});

test('search works from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no shortcut');
  await page.goto('/all/');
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
  await page.goto('/all/');
  await page.getByRole('button', { name: 'Notes on Import Check' }).last().click();
  const notes = page.getByRole('dialog', { name: 'Notes on Import Check' });
  await expect(notes.getByText('A blocked row beats a wrong row.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await notes.getByRole('button', { name: 'Close' }).click();
  await expect(notes).toBeHidden();
});

for (const spot of ['circle', 'headline', 'answer', 'empty space'])
  test(`a second tap on the ${spot} opens the project`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'A mouse opens it with one click');
    await page.route('**/first-glance/', (r) => r.fulfill({ contentType: 'text/html', body: 'First Glance' }));
    await page.goto('/all/');
    await page.waitForTimeout(2500);
    await page.locator('.hero .pick button', { hasText: 'Design' }).tap();
    await page.waitForTimeout(2500);
    const circle = page.locator('.pile a[data-n="First Glance"]');
    await circle.tap();
    await expect(page.locator('.now')).toContainText('Tap again to open.');
    // Leave time for a page that should not be opening yet.
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL('/all/');
    if (spot === 'circle') await circle.tap();
    else if (spot === 'headline') await page.locator('.poster').tap();
    else if (spot === 'answer') await page.locator('.now').tap();
    else {
      const row = await page.locator('.hero .row').boundingBox();
      await page.touchscreen.tap(200, (row?.y ?? 0) + (row?.height ?? 0) + 20);
    }
    await expect(page).toHaveURL(/\/first-glance\/$/);
  });

test('the circles stay on the page when its height changes a little', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone toolbars cause this');
  await page.goto('/all/');
  await page.waitForTimeout(3000);
  const size = page.viewportSize();
  if (!size) throw new Error('No viewport');
  await page.setViewportSize({ width: size.width, height: size.height - 70 });
  await page.waitForTimeout(2500);
  // Circles turn, which widens their boxes, so measure from the center.
  const under = await page.locator('.hero').evaluate((h) => Math.max(...[...h.querySelectorAll<HTMLElement>('.pile a:not(.out)')].map((a) => { const b = a.getBoundingClientRect(); return (b.top + b.bottom + a.offsetHeight) / 2; })) - h.getBoundingClientRect().bottom);
  expect(under).toBeLessThanOrEqual(1);
});
