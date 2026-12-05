import { expect, test } from '@playwright/test';

test('a new account votes for two photos and the leaderboard follows', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  const email = `voter${Date.now()}@example.com`;

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Share your shots/ })).toBeVisible();
  await expect(page.locator('[data-testid^="photo-card-"]')).toHaveCount(8);

  await page.getByTestId('header-register-link').click();
  await page.getByTestId('auth-submit-button').click();
  await expect(page.getByText('Please enter your email')).toBeVisible();
  await page.getByTestId('auth-email-input').fill(email);
  await page.getByTestId('auth-password-input').fill('123456');
  await page.getByTestId('auth-submit-button').click();
  await expect(page.getByTestId('header-balance')).toHaveText('100 ShareCoin');

  for (const title of ['Beef pho', 'Ha Long Bay']) {
    await page.getByTestId('home-search-input').fill(title);
    await page.locator('[data-testid^="photo-card-"]', { has: page.getByAltText(title) }).click();
    await page.getByTestId('photo-add-to-cart-button').click();
    await expect(page.getByTestId('photo-in-cart-link')).toBeVisible();
    await page.getByRole('link', { name: 'Explore', exact: true }).click();
  }
  await expect(page.getByTestId('header-cart-count')).toHaveText('2');

  await page.getByTestId('header-cart-link').click();
  await expect(page.getByTestId('cart-total')).toHaveText('2 ShareCoin');
  await page.getByTestId('cart-checkout-link').click();
  await expect(page.getByTestId('checkout-balance-after')).toHaveText('98 ShareCoin');
  await page.getByTestId('checkout-submit-button').click();

  await expect(page.getByTestId('order-code')).toHaveText(/^SS-\d{6}$/);
  await expect(page.getByTestId('header-balance')).toHaveText('98 ShareCoin');
  await expect(page.getByTestId('header-cart-count')).toHaveText('0');

  await page.getByTestId('order-my-photos-link').click();
  await expect(page.getByTestId('my-photos-list').getByRole('link', { name: 'Beef pho' })).toBeVisible();
  await expect(page.getByTestId('my-photos-list').getByRole('link', { name: 'Ha Long Bay' })).toBeVisible();

  await page.getByTestId('my-photos-list').getByRole('link', { name: 'Beef pho' }).click();
  await expect(page.getByTestId('photo-download-link')).toBeVisible();
  await expect(page.getByTestId('photo-buyers-list')).toContainText(email.slice(0, 2) + '***@example.com');
  await expect(page.getByTestId('photo-coins-earned')).toHaveText('1 ShareCoin');

  // The two photos with a vote now lead the leaderboard; the one shared first ranks first.
  await page.getByTestId('header-leaderboard-link').click();
  await expect(page.getByTestId('leaderboard-row-1')).toContainText('Ha Long Bay');
  await expect(page.getByTestId('leaderboard-row-1')).toContainText('1 vote');
  await expect(page.getByTestId('leaderboard-row-2')).toContainText('Beef pho');

  expect(consoleErrors).toEqual([]);
});
