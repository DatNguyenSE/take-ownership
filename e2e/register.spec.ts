import { expect, test } from '@playwright/test';

test('an attendee registers for the workshop and gets a code', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto('/');
  const workshop = page.getByRole('link', { name: /Workshop: AgentWorks/ });
  await expect(workshop).toContainText('Còn 3 chỗ');
  await expect(page.getByRole('link', { name: /Build Time: 90 phút/ })).toContainText('09:55–11:25');

  await workshop.click();
  await page.getByRole('button', { name: 'Đăng ký' }).click();
  await expect(page.getByText('Vui lòng nhập họ tên')).toBeVisible();

  await page.getByLabel('Họ tên').fill('Trần Thị B');
  await page.getByLabel('Số điện thoại').fill('0912345678');
  await page.getByLabel('Email').fill('b@example.com');
  await page.getByRole('button', { name: 'Đăng ký' }).click();

  await expect(page.getByTestId('registration-code')).toHaveText(/^WB-\d{6}$/);
  const code = (await page.getByTestId('registration-code').textContent())!;

  await page.getByRole('link', { name: 'Về lịch phiên' }).click();
  await expect(page.getByRole('link', { name: /Workshop: AgentWorks/ })).toContainText('Còn 2 chỗ');

  await page.getByRole('link', { name: 'Danh sách đăng ký' }).click();
  await expect(page.getByRole('cell', { name: code })).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
