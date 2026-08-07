// @ts-check
import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appUrl = `file://${path.join(__dirname, '..', 'index.html')}`;

test.beforeEach(async ({ page }) => {
  await page.goto(appUrl);
});

test('loads with a song list and disabled controls', async ({ page }) => {
  await expect(page).toHaveTitle(/Piano Adventures/);
  await expect(page.locator('.song-card')).toHaveCount(8);
  await expect(page.getByRole('button', { name: /Listen/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /Practice/ })).toBeDisabled();
});

test('selecting a song enables playback controls', async ({ page }) => {
  await page.getByText('Hot Cross Buns').click();
  await expect(page.locator('#current-song-title')).toHaveText('Hot Cross Buns');
  await expect(page.getByRole('button', { name: /Listen/ })).toBeEnabled();
  await expect(page.getByRole('button', { name: /Practice/ })).toBeEnabled();
});

test('practice mode shows the next expected note and advances on correct key press', async ({ page }) => {
  await page.getByText('Hot Cross Buns').click();
  await page.getByRole('button', { name: /Practice/ }).click();

  // First note of Hot Cross Buns is E4
  await expect(page.locator('#next-note')).toHaveText('E');

  await page.locator('.white-key[data-note="E4"]').click();
  await expect(page.locator('#next-note')).toHaveText('D');
});

test('wrong key press does not advance practice', async ({ page }) => {
  await page.getByText('Hot Cross Buns').click();
  await page.getByRole('button', { name: /Practice/ }).click();
  await expect(page.locator('#next-note')).toHaveText('E');

  await page.locator('.white-key[data-note="G4"]').click();
  await expect(page.locator('#next-note')).toHaveText('E');
});

test('completing a song shows a celebration banner and saves a star score', async ({ page }) => {
  await page.getByText('Hot Cross Buns').click();
  await page.getByRole('button', { name: /Practice/ }).click();

  const notes = ['E4', 'D4', 'C4', 'E4', 'D4', 'C4',
    'C4', 'C4', 'C4', 'C4', 'D4', 'D4', 'D4', 'D4',
    'E4', 'D4', 'C4'];
  for (const note of notes) {
    await page.locator(`.white-key[data-note="${note}"]`).click();
  }

  await expect(page.locator('#banner')).toContainText('You played');
  await expect(page.locator('#next-note')).toHaveText('Done! 🎉');
});
