import { expect, test } from '@playwright/test';

test('a customer buys end to end and the order shows in admin', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  // Home shows the 10 sample devices.
  await page.goto('/');
  await expect(page.getByTestId('product-card')).toHaveCount(10);
  await expect(page.getByTestId('cart-count')).toHaveText('0');

  // Search ignores case.
  await page.getByTestId('search').fill('sạc');
  await expect(page.getByTestId('product-card')).toHaveCount(1);
  await page.getByTestId('product-card').first().getByRole('link').click();

  // Product page: 190.000 ₫ charger, stock 30.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sạc USB-C 20 W');
  await expect(page.getByTestId('stock')).toContainText('Còn 30 chiếc');
  await page.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  // Cart: 1 unit = 190.000 ₫ + 30.000 ₫ shipping.
  await page.getByTestId('cart-button').click();
  await expect(page.getByTestId('cart-line')).toHaveCount(1);
  await expect(page.getByTestId('shipping')).toHaveText('30.000 ₫');
  await expect(page.getByTestId('total')).toHaveText('220.000 ₫');

  // Change quantity to 3: 570.000 ₫, free shipping.
  await page.getByRole('button', { name: 'Tăng số lượng' }).click();
  await page.getByRole('button', { name: 'Tăng số lượng' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('3');
  await expect(page.getByTestId('shipping')).toHaveText('Miễn phí');
  await expect(page.getByTestId('total')).toHaveText('570.000 ₫');

  // Checkout: empty form shows errors and places nothing.
  await page.getByTestId('go-checkout').click();
  await page.getByTestId('place-order').click();
  await expect(page.locator('.field-error')).toHaveCount(4);

  await page.getByLabel('Họ tên').fill('Trần Thị B');
  await page.getByLabel('Số điện thoại').fill('0912345678');
  await page.getByLabel('Email').fill('b@example.com');
  await page.getByLabel('Địa chỉ giao hàng').fill('2 Hai Bà Trưng, Quận 1');
  await page.getByTestId('place-order').click();

  // Confirmation shows the code and the total.
  await expect(page.getByTestId('confirmation')).toBeVisible();
  const code = (await page.getByTestId('order-code').textContent())?.trim() ?? '';
  expect(code).toMatch(/^TO-\d{6}$/);
  await expect(page.getByTestId('order-total')).toHaveText('570.000 ₫');
  await expect(page.getByTestId('cart-count')).toHaveText('0');

  // Stock went down.
  await page.goto('/san-pham/d09');
  await expect(page.getByTestId('stock')).toContainText('Còn 27 chiếc');

  // The order is in admin, newest first.
  await page.goto('/admin/don-hang');
  await expect(page.getByTestId('order-row').first()).toContainText(code);
  await expect(page.getByTestId('order-row').first()).toContainText('Trần Thị B');

  expect(consoleErrors).toEqual([]);
});

test('sold-out devices cannot be added to the cart', async ({ page }) => {
  await page.goto('/san-pham/d03');
  await expect(page.getByTestId('stock')).toHaveText('Hết hàng');
  await expect(page.getByTestId('add-to-cart')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Hết hàng' })).toBeDisabled();
});
