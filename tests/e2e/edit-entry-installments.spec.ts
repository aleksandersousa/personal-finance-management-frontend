import { expect, test } from '@playwright/test';

test.describe('edit entry installments', () => {
  test('sends unauthenticated users to login instead of the edit form', async ({
    page,
  }) => {
    await page.goto('/entries/00000000-0000-0000-0000-000000000000/edit');
    await expect(page).toHaveURL(/login/);
  });

  test('reduces a 3x purchase back to a single entry', async ({ page }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(
      !email || !password,
      'Defina E2E_EMAIL e E2E_PASSWORD com um usuário que tenha cartão cadastrado.'
    );

    await page.goto('/login');
    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Senha').fill(password!);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).not.toHaveURL(/login/);

    await page.goto('/entries/add');
    await page.getByLabel('Cartão de crédito').click();
    await page.getByRole('option').nth(1).click();
    await page.getByLabel('Valor').fill('10000');
    await page.getByLabel('Descrição').fill('Parcelado para colapsar e2e');
    const category = page.getByRole('radio', { name: /.+/ }).nth(2);
    if (await category.isVisible()) {
      await category.click();
    }
    await page.getByLabel('Parcelas').fill('3');
    await page.getByRole('button', { name: 'Adicionar compra' }).click();

    await expect(page).toHaveURL(/entries/);
    await expect(page.getByText(/1\/3/)).toBeVisible();

    await page.getByText('Parcelado para colapsar e2e').first().click();
    await expect(page).toHaveURL(/\/edit/);

    const parcelas = page.getByLabel('Parcelas');
    await parcelas.fill('');
    await expect(parcelas).toHaveValue('');
    await parcelas.fill('1');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();

    await expect(page).toHaveURL(/entries/);
    await expect(page.getByText('Transação atualizada')).toBeVisible();
    await expect(page.getByText(/1\/3/)).toHaveCount(0);
  });
});
