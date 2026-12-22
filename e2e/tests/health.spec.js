import { test, expect } from '@playwright/test';

test('opens the page and sees Backend is up', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Backend is up')).toBeVisible();
});
