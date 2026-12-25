import { expect, test } from '@playwright/test';

test.describe('entry form validation', () => {
  test('sends unauthenticated users to login instead of the new entry form', async ({
    page,
  }) => {
    await page.goto('/entries/add');
    await expect(page).toHaveURL(/login/);
  });

  test('registers a 3x purchase, then lets the parcelas field be cleared and retyped', async ({
    page,
  }) => {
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

    const parcelas = page.getByLabel('Parcelas');
    await expect(parcelas).toBeVisible();

    await parcelas.fill('3');
    await expect(parcelas).toHaveValue('3');
    await expect(page.getByText(/3x de/)).toBeVisible();

    await parcelas.fill('');
    await expect(parcelas).toHaveValue('');
    await expect(page.getByText('à vista')).toBeVisible();

    await parcelas.fill('2');
    await expect(parcelas).toHaveValue('2');
    await expect(page.getByText(/2x de/)).toBeVisible();
  });

  test('shows the missing category message after submitting without one', async ({
    page,
  }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(
      !email || !password,
      'Defina E2E_EMAIL e E2E_PASSWORD com um usuário com categorias de despesa.'
    );

    await page.goto('/login');
    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Senha').fill(password!);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).not.toHaveURL(/login/);

    await page.goto('/entries/add');
    await page.getByLabel('Valor').fill('10000');
    await page.getByLabel('Descrição').fill('Sem categoria');
    await page.getByRole('button', { name: /Adicionar/ }).click();

    await expect(page.getByText('Categoria é obrigatória')).toBeVisible();
    await expect(page.getByText(/Invalid input/)).toHaveCount(0);
    await expect(page).toHaveURL(/entries\/add/);
  });
});
