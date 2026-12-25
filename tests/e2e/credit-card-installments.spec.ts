import { expect, test } from '@playwright/test';

test.describe('credit card installments', () => {
  test('sends unauthenticated users to login instead of the new entry form', async ({
    page,
  }) => {
    await page.goto('/entries/add');
    await expect(page).toHaveURL(/login/);
    await expect(
      page.getByRole('heading', { name: 'Bem-vindo de volta' })
    ).toBeVisible();
  });

  test('shows a visible login error without clearing the form', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill('nobody@example.com');
    await page.getByRole('textbox', { name: 'Senha' }).fill('senha-invalida-123');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('alert').first()).toBeVisible();
    await expect(page.getByText(/erro ao fazer login/i)).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveValue('nobody@example.com');
  });

  test('registers a 3x purchase and shows 1/3 on the fatura when credentials exist', async ({
    page,
  }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(
      !email || !password,
      'Defina E2E_EMAIL e E2E_PASSWORD com um usuário que tenha cartão cadastrado. Sem API local autenticada este cenário não roda.'
    );

    await page.goto('/login');
    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Senha').fill(password!);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).not.toHaveURL(/login/);

    await page.goto('/entries/add');
    await expect(page.getByRole('heading', { name: 'Nova transação' })).toBeVisible();
    await expect(page.getByLabel('Parcelas')).toHaveCount(0);

    await page.getByLabel('Cartão de crédito').click();
    await page.getByRole('option').nth(1).click();
    await expect(page.getByLabel('Parcelas')).toBeVisible();
    await expect(page.getByText('à vista')).toBeVisible();

    await page.getByLabel('Cartão de crédito').click();
    await page.getByRole('option').nth(0).click();
    await expect(page.getByText(/próxima fatura/)).toBeVisible();
    await expect(page.getByText(/nessa fatura/)).toHaveCount(0);
    await page.getByLabel('Cartão de crédito').click();
    await page.getByRole('option').nth(1).click();

    await page.getByLabel('Valor').fill('10000');
    await page.getByLabel('Descrição').fill('Notebook parcelado e2e');
    const category = page.getByRole('radio', { name: /.+/ }).nth(2);
    if (await category.isVisible()) {
      await category.click();
    }
    await page.getByLabel('Parcelas').fill('3');
    await expect(page.getByText(/3x de/)).toBeVisible();
    await page.getByRole('button', { name: 'Adicionar compra' }).click();

    await expect(page).toHaveURL(/entries/);
    await expect(page.getByText(/Notebook parcelado e2e/)).toBeVisible();
    await expect(page.getByText(/1\/3/)).toBeVisible();
    await expect(page.getByText('Em aberto').first()).toBeVisible();
  });
});
