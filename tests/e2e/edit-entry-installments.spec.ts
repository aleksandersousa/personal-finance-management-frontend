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

    const category = page.getByRole('radio', { name: /.+/ }).first();
    await expect(category).toBeVisible();
    await category.click();

    await page.getByLabel('Parcelas').fill('3');
    await expect(page.getByText(/3x de/)).toBeVisible();
    await page.getByRole('button', { name: 'Adicionar compra' }).click();
    await expect(page).toHaveURL(/entries/);

    await page.goto('/entries/add');
    await page.getByLabel('Descrição').fill('Controle e2e');
    await page.getByLabel('Valor').fill('5000');
    const controlCategory = page.getByRole('radio', { name: /.+/ }).first();
    await expect(controlCategory).toBeVisible();
    await controlCategory.click();
    await page.getByRole('button', { name: /Adicionar/ }).click();
    await expect(page).toHaveURL(/entries/);

    const row = page.getByText('Parcelado para colapsar e2e').first();
    const listHref = await page
      .getByText('Parcelado para colapsar e2e')
      .first()
      .getAttribute('href');
    test.skip(
      !listHref,
      'A compra parcelada não aparece na listagem do mês corrente; a fatura cai no mês seguinte.'
    );

    await row.click();
    await expect(page).toHaveURL(/\/edit/);

    const editUrl = page.url();
    const parcelas = page.getByLabel('Parcelas');
    await expect(parcelas).toHaveValue('3');

    await parcelas.fill('');
    await expect(parcelas).toHaveValue('');
    await parcelas.fill('1');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();

    await expect(page).toHaveURL(/entries/);
    await expect(page.getByText('Transação atualizada')).toBeVisible();

    await page.goto(editUrl);
    await expect(page.getByLabel('Parcelas')).toHaveValue('1');
    await expect(page.getByText('à vista')).toBeVisible();
  });
});
