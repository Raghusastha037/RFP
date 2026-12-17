import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'admin@sedin.example';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'admin123';

test.describe('Users and login flow', () => {
  test('logged-out user is redirected to login and unauthenticated API calls return 401', async ({
    page,
    request,
  }) => {
    const meResponse = await request.get('/api/auth/me');
    expect(meResponse.status()).toBe(401);

    const rfpsResponse = await request.get('/api/rfps');
    expect(rfpsResponse.status()).toBe(401);

    await page.goto('/rfps');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in to Signal78' })).toBeVisible();
  });

  test('wrong email or password returns 401 and shows Invalid email or password.', async ({
    page,
  }) => {
    await page.goto('/login');

    const pwInput = page.getByLabel('Password', { exact: true });
    await expect(pwInput).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(pwInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await expect(pwInput).toHaveAttribute('type', 'password');

    await page.getByLabel('Email').fill(ADMIN_EMAIL);
    await pwInput.fill('wrong-password');

    const [loginResponse] = await Promise.all([
      page.waitForResponse((res) => res.url().includes('/api/auth/login')),
      page.getByRole('button', { name: /Sign In/i }).click(),
    ]);

    expect(loginResponse.status()).toBe(401);
    await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');
  });

  test('login persists across refresh, navigation works, and back button after logout blocks protected pages', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/rfps$/);
    await expect(page.getByText('Admin User')).toBeVisible();

    // Navigation links for Brain and Files show Coming soon
    await page.getByRole('link', { name: 'Brain' }).click();
    await expect(page).toHaveURL(/\/brain$/);
    await expect(page.getByRole('heading', { name: 'Brain' })).toBeVisible();
    await expect(page.getByText('Coming soon')).toBeVisible();

    await page.getByRole('link', { name: 'Files' }).click();
    await expect(page).toHaveURL(/\/files$/);
    await expect(page.getByRole('heading', { name: 'Files' })).toBeVisible();
    await expect(page.getByText('Coming soon')).toBeVisible();

    // Refresh keeps admin logged in
    await page.reload();
    await expect(page).toHaveURL(/\/files$/);
    await expect(page.getByRole('heading', { name: 'Files' })).toBeVisible();
    await expect(page.getByText('Admin User')).toBeVisible();

    // Log out and verify browser Back button does not expose protected pages
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in to Signal78' })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in to Signal78' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Files' })).not.toBeVisible();
  });
});
