import { expect, test } from 'playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { statSync } from 'node:fs';
import { briefs, contact, more, offers, scenes } from '../src/data/work';
test('the dots take the shape of each scene', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  await page.goto('./');
  await expect(page.locator('html')).toHaveClass(/dots-on/);
  const canvas = page.locator('#dots');
  await expect(canvas).toHaveAttribute('data-scene', 'portrait');
  for (const [id, dots] of [...scenes.map((s) => [s.id, s.dots]), ['clients', 'calendar'], ['contact', 'bangladesh']]) {
    await page
      .locator(`#${id} .slot`)
      .evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY + e.clientHeight / 2 - innerHeight / 2));
    await expect(canvas).toHaveAttribute('data-scene', dots!, { timeout: 15000 });
  }
  expect(errors).toEqual([]);
});
test('is accessible, fits the screen, and motion can be paused', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await expect(page.getByRole('button', { name: 'Play motion' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page: page as never }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});
test('starts still for people who prefer less motion', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await page.goto(baseURL!);
  await expect(page.getByRole('button', { name: 'Play motion' })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dots-on/);
});
test('shows the photo and all work without JavaScript', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto(baseURL!);
  await expect(page.getByAltText(/Md Minhazur Rahman/)).toBeVisible();
  for (const s of scenes) await expect(page.getByRole('heading', { name: s.title })).toBeVisible();
});
test('a client can find the services and send a message', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'What I can build for you' }).click();
  await expect(page.getByRole('heading', { name: 'What I can build for you' })).toBeInViewport();
  for (const o of offers) await expect(page.getByRole('link', { name: o.proof })).toHaveAttribute('href', o.url);
  await expect(page.getByRole('link', { name: 'Describe your problem' })).toHaveAttribute('href', contact);
});
test('every picture has the same number of dots', () => {
  for (const n of ['portrait', 'leaf', 'bag', 'book', 'bangladesh', 'calendar'])
    expect(statSync(`public/dots/${n}.bin`).size).toBe(16516 * 8);
});
test('links to work are unique and secure', () => {
  const urls = [
    ...scenes.flatMap((s) => [s.live, s.code]),
    ...briefs.map((b) => b.url),
    ...more.map((m) => m.url),
    ...offers.map((o) => o.url),
    contact,
  ].filter(Boolean) as string[];
  expect(new Set(urls).size).toBe(urls.length);
  for (const u of urls) expect(u).toMatch(/^https:/);
});
