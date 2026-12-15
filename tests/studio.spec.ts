import { expect, test } from '@playwright/test';

test.describe('Cinematic AI Studio E2E', () => {
  test('generates a cinematic website from "MAKE A CINEMATIC FOR THIS" and opens Visual Editor', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('What cinematic website shall we direct today?')).toBeVisible();

    const promptBox = page.getByPlaceholder(/Make a cinematic for a luxury car showroom/i);
    await promptBox.fill('Make a cinematic for a luxury car showroom named Valkyrie Motors');

    await page.getByRole('button', { name: /Generate Website/i }).click();

    await page.waitForURL(/\/editor\/.+/, { timeout: 20_000 });
    await expect(page.getByText('Section Inspector')).toBeVisible();
    await expect(page.getByText('Valkyrie Motors').first()).toBeVisible();

    // Test AI Chat Command inside Visual Editor
    const aiInput = page.getByPlaceholder(/Change theme to black and gold/i);
    await aiInput.fill('Change theme to black and gold');
    await page.getByRole('button', { name: 'Send AI command' }).click();

    await expect(page.getByText(/Applied Luxury Black & Gold palette/i)).toBeVisible({ timeout: 10_000 });

    // Test responsive viewport switcher
    await page.getByRole('button', { name: 'Mobile preview' }).click();
    await page.getByRole('button', { name: 'Tablet preview' }).click();
    await page.getByRole('button', { name: 'Desktop preview' }).click();
  });

  test('renders fullscreen preview route cleanly', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Make a cinematic for a restaurant.' }).click();
    await page.getByRole('button', { name: /Generate Website/i }).click();
    await page.waitForURL(/\/editor\/.+/, { timeout: 20_000 });

    await page.getByRole('link', { name: /Preview/i }).click();
    await page.waitForURL(/\/preview\/.+/, { timeout: 15_000 });
    await expect(page.getByRole('link', { name: /Back to Editor/i })).toBeVisible();
  });
});
