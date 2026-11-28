import { expect, test } from '@playwright/test';

test('guest can add an Audi TT to Garage', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Guest log in' }).click();

  await expect(page).toHaveURL('/panel/garage');
  await expect(page.getByText('You don’t have any cars in')).toBeVisible();

  await page.getByRole('button', { name: 'Add car' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Brand').selectOption({ label: 'Audi' });

  const model = dialog.getByLabel('Model');
  await expect(model).toBeEnabled();
  await model.selectOption({ label: 'TT' });
  await dialog.getByRole('spinbutton', { name: 'Mileage' }).fill('12000');
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/panel/garage');
  const carTitle = page
    .getByRole('list')
    .getByRole('listitem')
    .getByText('Audi TT', { exact: true });
  await expect(carTitle).toBeVisible();
});
