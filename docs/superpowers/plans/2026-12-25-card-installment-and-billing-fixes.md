# Card installment update and closing day fixes — frontend plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Send `installmentCount` to the API in every edit, show the category validation message in Portuguese, and preview the invoice of a purchase made on the card closing day as the next invoice.

**Architecture:** `RemoteUpdateEntry` stops dropping `installmentCount === 1`. `entryFormSchema` gives `z.string()` an explicit pt-BR message so Zod 4’s `invalid_type` error stops leaking the English default. `calculateCreditCardCycle` changes its closing-day comparison from `>` to `>=`, which also drives the form preview, and the product copy that states the old rule is rewritten.

**Tech Stack:** Next.js 16, React 19, Zod 4.0.13, Jest + Testing Library, Playwright.

**Spec:** This plan, section “Defeitos e decisões”. The API counterpart is `api/docs/superpowers/plans/2026-12-25-card-installment-and-billing-fixes.md`.

## Defeitos e decisões

- **Defeito 1.** `RemoteUpdateEntry.update` only adds `installmentCount` to the PUT body when `params.installmentCount > 1`, so 3 → 1 never leaves the browser. `updateEntryAction` still redirects with `success=entry_updated`, which is the toast the user sees.
- **Decisão 1.1.** The field is sent whenever it is a number, including 1. `RemoteAddEntry` is untouched: creation with 1 keeps omitting the field.
- **Defeito 2.** `categoryId` preprocesses `''` and `null` into `undefined`, which triggers Zod 4’s `invalid_type` error. `.min(1, 'Categoria é obrigatória')` never runs, so the default English message is shown. Verified with the installed zod 4.0.13.
- **Decisão 2.1.** `z.string({ message: 'Categoria é obrigatória' })` covers the type error and keeps `.min(1, …)` for the empty-string case.
- **Defeito 3.** `closingOffset = day > closingDay ? 1 : 0` puts a purchase made on the closing day in the invoice that closes that same day, and the UI states that rule in two places. The user confirmed the next invoice is correct, so the comparison becomes `day >= closingDay` and the copy changes with it.
- **Defeito 4.** The Parcelas input is controlled by `value={String(installmentCount)}`, and its `onChange` rewrites every invalid value back to `1`. Clearing the field yields `Number('') === 0`, which is not `> 0`, so the field is repopulated with `1` on the same keystroke. The field can never be empty, so changing 1 → 2 forces the user to select the `1` and overwrite it. Verified in jsdom: after clearing, `input.value` is still `'1'`.
- **Decisão 4.1.** The input keeps a string draft so an empty field is representable while typing. An empty draft means à vista and resolves to `1` in the submit payload, which matches the existing `'à vista'` helper text.
- **Decisão 4.2.** The draft is sanitized to digits. Without that, relaxing the current coercion would let `2.5` reach the schema, whose `int` check answers `Invalid input: expected int, received number` — the same English leak as Defeito 2, in a different field. Verified with the installed zod.

## Global Constraints

- User-facing copy is pt-BR.
- Closing and due days are 1–28.
- `installmentCount` valid range is 1–36; the field only appears when a card is selected.
- An empty Parcelas field means à vista and resolves to `1`.
- No new npm dependencies.
- `ENFORCE_COVERAGE` stays off; the 90% target is measured per touched file and the global threshold is not raised.
- TDD: failing test first, observed fail, minimal code, green suite.

## Review Focus

- A purchase made on the closing day must preview the following month’s due date, including December → January rollover.
- A purchase made the day before the closing day must keep previewing the current invoice.
- Saving an edit with Parcelas changed to 1 must reach the API; the toast alone is not proof.
- An empty category must show `Categoria é obrigatória` and must not submit.
- Clearing the Parcelas field must leave it empty, and typing a new digit must produce that digit.
- An empty Parcelas field must submit `installmentCount: 1` and preview `à vista`.
- No visible copy may still claim that a purchase made on the closing day enters that invoice.

## QA strategy

**Comportamentos observáveis**

- `RemoteUpdateEntry`: `installmentCount: 1` appears in the PUT body; `3` appears; `undefined` leaves the key out; every other body field is unchanged.
- Edit form: `mode='edit'` with `initialValues.installmentCount = 3`, user sets Parcelas to 1 and submits → `onSubmit` receives `installmentCount: 1`.
- Parcelas input: clearing it leaves the field empty (not `'1'`); typing `2` after clearing yields `'2'` and the `2x de` preview; submitting with the field empty sends `installmentCount: 1` and shows `à vista`; `0` and `37` still surface the existing `Parcelas deve ser no mínimo 1` / `Parcelas deve ser no máximo 36` messages; `2.5` becomes `25` and `3e` becomes `3`, with no English message anywhere.
- Schema: `categoryId: ''` and `null` both yield the message `Categoria é obrigatória`; `'cat-1'` stays valid; no issue message contains `Invalid input`.
- Form: submitting without a category shows an alert with `Categoria é obrigatória` and does not call `onSubmit`.
- Closing day: purchase on 2026-03-03 with card 3/10 previews `Vence em 10 de abril`; purchase on 2026-03-02 previews `Vence em 10 de março`; purchase on 2026-12-03 previews January 2027.
- Copy: with a card selected the helper text mentions the next invoice and no rendered text matches `/nessa fatura/`; the card dialog description mentions the next invoice and keeps `Fechamento e vencimento definem em qual fatura cada compra entra.`
- Browser: after selecting a card on `/entries/add`, the next-invoice copy is visible and `/nessa fatura/` appears nowhere on the page.

**Arquivos de teste**

| Arquivo | Cobre |
|---|---|
| `tests/domain/credit-card-cycle.spec.ts` (estender) | fechamento no dia, virada de ano, fechamento 28 em fevereiro, véspera, `dueDay === closingDay`, overflow de 31 |
| `tests/infra/validation/entry-form-schema.spec.ts` (estender) | defeito 2 |
| `tests/presentation/components/entry-form.spec.tsx` (estender) | edição 3 → 1, erro visível da categoria, preview no dia do fechamento, copy do helper, campo Parcelas apagável |
| `tests/e2e/credit-card-installments.spec.ts` (estender) | copy no browser |
| `tests/data/usecases/entries/remote-update-entry.spec.ts` (criar) | defeito 1 na camada de dados, espelhando `remote-add-entry.spec.ts` |
| `tests/presentation/components/credit-cards-card.spec.tsx` (criar) | copy do diálogo |
| `tests/e2e/edit-entry-installments.spec.ts` (criar) | fluxo de edição 3 → 1 ponta a ponta |
| `tests/e2e/add-entry-validation.spec.ts` (criar) | defeito 2 no browser |

Todo e2e autenticado segue o guard de `E2E_EMAIL`/`E2E_PASSWORD` já usado em `credit-card-installments.spec.ts`.

**Comandos:** `pnpm test`, `pnpm test --coverage`, `pnpm type-check`, `pnpm test:e2e`. Antes do PR: `pnpm test --coverage`, `pnpm type-check` e os e2e dos fluxos tocados.

**Como os 90% serão medidos:** `ENFORCE_COVERAGE` continua desligado e o piso global não sobe. A medição é por arquivo tocado, lendo `coverage/lcov-report/` e exigindo 90% de statements, branches, functions e lines. `remote-update-entry.ts` fecha em 100% com o spec novo. `credit-cards-card.tsx` não chega a 90% com um teste de diálogo: o alvo é cobrir integralmente o trecho alterado e reportar o número do arquivo.

**Fica de fora:** mudar a criação à vista (`RemoteAddEntry` continua omitindo `installmentCount` quando é 1); `updateEntryAction` e o redirect `success=entry_updated`; backfill de faturas; bloqueio de campos quando a fatura está paga; ligar `ENFORCE_COVERAGE`; e2e que dependam de escolher um dia de fechamento arbitrário; trocar `type='number'` por um input de máscara; máscara de digitação nos outros inputs numéricos de `datetime-picker.tsx`.

**Riscos de regressão:** `'keeps the same cycle when the purchase is on the closing day'` fixa a regra antiga e precisa ser reescrito; os outros sete testes do mesmo arquivo, `'moves due date to the next month when due day equals closing day'` e `'overflows February when closing day is 31'` ficam intocados. Em `entry-form.spec.tsx`, `'submits installmentCount when greater than 1'`, `'previews 3x de…'` e `'locks amount and parcelas when a fatura was paid'` ficam intocados — o último exige que o campo desabilitado continue mostrando `3`, então o rascunho em texto não pode alterar o valor inicial. `remote-add-entry.spec.ts` incluindo `'omits installmentCount for à vista purchases'` fica intocado. `entry-list-item.spec.tsx` e `statement-detail.spec.tsx` não são afetados. `credit-cards-card.spec.tsx` depende de Radix Dialog em jsdom; se o diálogo não montar, fixar a copy no e2e de configurações em vez de alterar produção.

---

### Task 1: Closing day belongs to the next invoice

**Files:**
- Modify: `src/domain/credit-card-cycle.ts:18`
- Test: `tests/domain/credit-card-cycle.spec.ts`

**Interfaces:**
- Produces: `calculateCreditCardCycle(purchaseDate: Date, closingDay: number, dueDay: number): CreditCardCycle` unchanged in shape; only the boundary moves.

- [ ] **Step 1: Write the failing tests**

Rewrite `'keeps the same cycle when the purchase is on the closing day'` as `'moves a purchase on the closing day into the next cycle'`, and add the boundary cases using `atLocalNoon`:

```ts
it('moves a purchase on the closing day into the next cycle', () => {
  const purchaseDate = new Date(2026, 2, 3, 9, 0, 0);

  const cycle = calculateCreditCardCycle(purchaseDate, 3, 10);

  expect(cycle.periodStart).toEqual(atLocalNoon(2026, 2, 4));
  expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 3, 3));
  expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 10));
});

it('moves a December closing-day purchase into the next year', () => {
  const cycle = calculateCreditCardCycle(new Date(2026, 11, 3), 3, 10);

  expect(cycle.periodEnd).toEqual(atLocalNoon(2027, 0, 3));
  expect(cycle.dueDate).toEqual(atLocalNoon(2027, 0, 10));
});

it('moves a February closing-day purchase to the March statement', () => {
  const cycle = calculateCreditCardCycle(new Date(2026, 1, 28), 28, 10);

  expect(cycle.periodStart).toEqual(atLocalNoon(2026, 2, 1));
  expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 2, 28));
  expect(cycle.dueDate).toEqual(atLocalNoon(2026, 3, 10));
});

it('keeps the day before the closing day in the current cycle', () => {
  const cycle = calculateCreditCardCycle(new Date(2026, 1, 27), 28, 10);

  expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 1, 28));
  expect(cycle.dueDate).toEqual(atLocalNoon(2026, 2, 10));
});

it('moves the due date two months ahead when due day equals closing day', () => {
  const cycle = calculateCreditCardCycle(new Date(2026, 2, 3), 3, 3);

  expect(cycle.periodEnd).toEqual(atLocalNoon(2026, 3, 3));
  expect(cycle.dueDate).toEqual(atLocalNoon(2026, 4, 3));
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test tests/domain/credit-card-cycle.spec.ts`
Expected: FAIL — the closing-day cases report the same month instead of the next one.

- [ ] **Step 3: Change the boundary in `src/domain/credit-card-cycle.ts`**

Replace line 18 with:

```ts
  const closingOffset = day >= closingDay ? 1 : 0;
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test tests/domain/credit-card-cycle.spec.ts`
Expected: PASS. `'moves due date to the next month when due day is before closing'` and `'overflows February when closing day is 31'` must still pass untouched.

- [ ] **Step 5: Commit**

```bash
git add src/domain/credit-card-cycle.ts tests/domain/credit-card-cycle.spec.ts
git commit -m "fix: preview the next invoice for closing-day purchases"
```

### Task 2: Category validation speaks Portuguese

**Files:**
- Modify: `src/infra/validation/entry-form-schema.ts:13-16`
- Test: `tests/infra/validation/entry-form-schema.spec.ts`

**Interfaces:**
- Produces: `entryFormSchema` keeps its shape; only the `categoryId` message changes.

- [ ] **Step 1: Write the failing tests**

```ts
describe('entryFormSchema categoryId', () => {
  it('reports an empty category in Portuguese', () => {
    const result = entryFormSchema.safeParse({ ...validBase, categoryId: '' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe('Categoria é obrigatória');
  });

  it('reports a null category in Portuguese', () => {
    const result = entryFormSchema.safeParse({ ...validBase, categoryId: null });

    expect(result.error?.issues[0].message).toBe('Categoria é obrigatória');
  });

  it('never leaks an English default message', () => {
    const result = entryFormSchema.safeParse({ ...validBase, categoryId: '' });

    expect(JSON.stringify(result.error?.issues)).not.toContain('Invalid input');
  });

  it('accepts a selected category', () => {
    const parsed = entryFormSchema.parse({ ...validBase, categoryId: 'cat-1' });

    expect(parsed.categoryId).toBe('cat-1');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test tests/infra/validation/entry-form-schema.spec.ts`
Expected: FAIL — the message is `Invalid input: expected string, received undefined`.

- [ ] **Step 3: Give `z.string()` the message**

```ts
    categoryId: z.preprocess(
      val => (val === null || val === '' ? undefined : val),
      z.string({ message: 'Categoria é obrigatória' }).min(
        1,
        'Categoria é obrigatória'
      )
    ),
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test tests/infra/validation/entry-form-schema.spec.ts`
Expected: PASS, including the existing installment cases.

- [ ] **Step 5: Commit**

```bash
git add src/infra/validation/entry-form-schema.ts tests/infra/validation/entry-form-schema.spec.ts
git commit -m "fix: report the missing category in Portuguese"
```

### Task 3: The update request carries installment count 1

**Files:**
- Modify: `src/data/usecases/entries/remote-update-entry.ts:23-25`
- Test: `tests/data/usecases/entries/remote-update-entry.spec.ts` (new)

**Interfaces:**
- Consumes: `UpdateEntryParams` from `src/domain/usecases/entries/update-entry.ts`, unchanged.
- Produces: `RemoteUpdateEntry.update` sends `installmentCount` whenever it is a number.

- [ ] **Step 1: Write the failing tests**

Mirror `tests/data/usecases/entries/remote-add-entry.spec.ts`: an `HttpClient` with `put: jest.fn()` resolving a full entry payload, and a `makeParams()` helper.

```ts
it('sends installmentCount 1 so the count can go back to à vista', async () => {
  await sut.update(makeParams({ installmentCount: 1 }));

  expect(httpClient.put).toHaveBeenCalledWith(
    'any_url/entry-1',
    expect.objectContaining({ installmentCount: 1 })
  );
});

it('sends installmentCount greater than 1', async () => {
  await sut.update(makeParams({ installmentCount: 3 }));

  expect(httpClient.put).toHaveBeenCalledWith(
    'any_url/entry-1',
    expect.objectContaining({ installmentCount: 3 })
  );
});

it('omits installmentCount when it is undefined', async () => {
  await sut.update(makeParams({ installmentCount: undefined }));

  const body = (httpClient.put as jest.Mock).mock.calls[0][1];
  expect(body).not.toHaveProperty('installmentCount');
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test tests/data/usecases/entries/remote-update-entry.spec.ts`
Expected: FAIL on the `installmentCount: 1` case — the body has no such key.

- [ ] **Step 3: Send the field whenever it is a number**

Replace the conditional spread in `src/data/usecases/entries/remote-update-entry.ts` with:

```ts
        ...(typeof params.installmentCount === 'number'
          ? { installmentCount: params.installmentCount }
          : {}),
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test tests/data/usecases/entries/remote-update-entry.spec.ts`
Expected: PASS on all three cases.

- [ ] **Step 5: Commit**

```bash
git add src/data/usecases/entries/remote-update-entry.ts tests/data/usecases/entries/remote-update-entry.spec.ts
git commit -m "fix: send installment count 1 when editing a card purchase"
```

### Task 4: The edit form submits count 1 and the preview follows the new rule

**Files:**
- Modify: `src/presentation/components/client/entry-form.tsx:438`
- Test: `tests/presentation/components/entry-form.spec.tsx`

**Interfaces:**
- Consumes: `calculateCreditCardCycle` from Task 1 and `entryFormSchema` from Task 2.
- Produces: no new exports.

- [ ] **Step 1: Write the failing tests**

```tsx
it('submits installmentCount 1 when the user reduces the parcelas', async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();
  render(
    <EntryForm
      mode='edit'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        amount: '33,33',
        description: 'Notebook',
        categoryId: category.id,
        installmentCount: 3,
      }}
      onSubmit={onSubmit}
    />
  );

  fireEvent.change(screen.getByLabelText('Parcelas'), {
    target: { value: '1' },
  });
  await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ installmentCount: 1 }),
    expect.anything()
  );
});

it('shows the missing category in Portuguese and does not submit', async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{ accountId: account.id, amount: '100,00', description: 'Notebook' }}
      onSubmit={onSubmit}
    />
  );

  await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

  expect(screen.getByText('Categoria é obrigatória')).toBeInTheDocument();
  expect(screen.queryByText(/Invalid input/)).not.toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('previews the next invoice for a purchase on the closing day', () => {
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        issueDate: new Date(2026, 2, 3),
      }}
      onSubmit={jest.fn()}
    />
  );

  expect(screen.getByText(/Vence em 10 de abril/)).toBeInTheDocument();
});

it('states that closing-day purchases go to the next invoice', () => {
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{ accountId: account.id }}
      onSubmit={jest.fn()}
    />
  );

  expect(screen.getByText(/próxima fatura/)).toBeInTheDocument();
  expect(screen.queryByText(/nessa fatura/)).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test tests/presentation/components/entry-form.spec.tsx`
Expected: FAIL — the edit case submits `installmentCount: 3`, the category case shows the English message, and the helper text still says `nessa fatura`.

- [ ] **Step 3: Rewrite the helper text**

In `src/presentation/components/client/entry-form.tsx`, replace the non-card branch of the card `helperText`:

```tsx
                      : 'Opcional. Compras no dia do fechamento entram na próxima fatura.'
```

The preview needs no change: it already calls `calculateCreditCardCycle`, which Task 1 fixed.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test tests/presentation/components/entry-form.spec.tsx`
Expected: PASS, including `'submits installmentCount when greater than 1'`, `'previews 3x de…'` and `'locks amount and parcelas when a fatura was paid'`.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/components/client/entry-form.tsx tests/presentation/components/entry-form.spec.tsx
git commit -m "fix: submit count 1 and preview the next invoice in the entry form"
```

### Task 5: The Parcelas field can be cleared

**Files:**
- Modify: `src/presentation/components/client/entry-form.tsx` (installment input and its `onChange`)
- Test: `tests/presentation/components/entry-form.spec.tsx`

**Interfaces:**
- Consumes: `installmentCount` as it is typed today (`number`), `formatInstallmentPreview`, `parseCurrencyInput`.
- Produces: `onSubmit` keeps receiving `installmentCount` as a `number`; an empty field resolves to `1`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('lets the user clear the parcelas field before typing a new value', () => {
  render(
    <EntryForm
      mode='edit'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        amount: '33,33',
        description: 'Notebook',
        categoryId: category.id,
        installmentCount: 1,
      }}
      onSubmit={jest.fn()}
    />
  );

  const input = screen.getByLabelText('Parcelas') as HTMLInputElement;

  fireEvent.change(input, { target: { value: '' } });
  expect(input.value).toBe('');

  fireEvent.change(input, { target: { value: '2' } });
  expect(input.value).toBe('2');
});

it('submits 1 when the parcelas field is left empty', async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        amount: '100,00',
        description: 'Notebook',
        categoryId: category.id,
      }}
      onSubmit={onSubmit}
    />
  );

  fireEvent.change(screen.getByLabelText('Parcelas'), {
    target: { value: '' },
  });
  await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ installmentCount: 1 }),
    expect.anything()
  );
});

it('keeps the existing range messages for 0 and 37', async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        amount: '100,00',
        description: 'Notebook',
        categoryId: category.id,
      }}
      onSubmit={onSubmit}
    />
  );

  fireEvent.change(screen.getByLabelText('Parcelas'), {
    target: { value: '37' },
  });
  await user.click(screen.getByRole('button', { name: 'Adicionar compra' }));

  expect(
    screen.getByText('Parcelas deve ser no máximo 36')
  ).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('ignores non-digit characters instead of leaking an English message', () => {
  render(
    <EntryForm
      mode='create'
      categories={[category]}
      accounts={[account]}
      initialValues={{
        accountId: account.id,
        amount: '100,00',
        description: 'Notebook',
        categoryId: category.id,
      }}
      onSubmit={jest.fn()}
    />
  );

  const input = screen.getByLabelText('Parcelas') as HTMLInputElement;

  fireEvent.change(input, { target: { value: '2.5' } });
  expect(input.value).toBe('25');

  fireEvent.change(input, { target: { value: '3e' } });
  expect(input.value).toBe('3');

  expect(screen.queryByText(/Invalid input/)).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test tests/presentation/components/entry-form.spec.tsx`
Expected: FAIL on the first test — `input.value` is `'1'` right after clearing.

- [ ] **Step 3: Keep a string draft for the field**

The field must keep two things in sync: the `number` the rest of the form already uses (`installmentCount` in `values`, read by the preview, the submit payload and `lockInstallmentFields`) and the raw text the user is typing. Keep `values.installmentCount` as the source of truth and add a draft beside it.

Add the draft next to the other state, seeded from `initialValues`:

```tsx
  const [installmentDraft, setInstallmentDraft] = useState(() =>
    String(initialValues?.installmentCount ?? 1)
  );
```

Resolve the draft to the number the rest of the form uses, replacing the current `const installmentCount = values.installmentCount ?? 1;`:

```tsx
  const installmentCount =
    installmentDraft === '' ? 1 : Number(installmentDraft);
```

Render the input from the draft and stop coercing in `onChange`, so an empty field stays empty. Sanitize to digits so a decimal point or an `e` never reaches the schema:

```tsx
                  value={installmentDraft}
                  onChange={e => {
                    const raw = e.target.value.replace(/\D/g, '').slice(0, 2);
                    setInstallmentDraft(raw);
                    update('installmentCount', raw === '' ? 1 : Number(raw));
                  }}
```

`slice(0, 2)` caps the field at the two digits `36` needs, which also keeps `0` reachable so the existing `Parcelas deve ser no mínimo 1` message still appears instead of being silently clamped.

`selectAccount` and `changeType` reset the count to `1` today. They must reset the draft with the same condition, so leaving the card clears the field and switching to income clears it too:

```tsx
    if (nextId) {
      // keep the current draft
    } else {
      setInstallmentDraft('1');
    }
```

In `changeType`, reset the draft only when the type is not `EXPENSE`:

```tsx
    if (type !== 'EXPENSE') {
      setInstallmentDraft('1');
    }
```

Both are plain state setters called next to the existing `setValues`, not inside the `setValues` updater, so the draft and the values stay in step without nesting updates.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test tests/presentation/components/entry-form.spec.tsx`
Expected: PASS, including `'previews 3x de…'`, `'submits installmentCount when greater than 1'` and `'locks amount and parcelas when a fatura was paid'`. The locked case seeds `installmentCount: 3`, so the draft must render `3` in the disabled field — if it renders `1`, the draft is not seeded from `initialValues`.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/components/client/entry-form.tsx tests/presentation/components/entry-form.spec.tsx
git commit -m "fix: let the parcelas field be cleared before typing"
```

### Task 6: The card dialog states the new rule

**Files:**
- Modify: `src/presentation/components/client/credit-cards-card.tsx:240`
- Test: `tests/presentation/components/credit-cards-card.spec.tsx` (new)

**Interfaces:**
- Produces: no new exports.

- [ ] **Step 1: Write the failing test**

Mock `next/navigation` (`useRouter`), `@/presentation/actions` (`addAccountAction`, `updateAccountAction`, `deleteAccountAction`) and `sonner`.

```tsx
it('states that closing-day purchases go to the next invoice', async () => {
  const user = userEvent.setup();
  render(<CreditCardsCard accounts={[]} />);

  await user.click(screen.getByRole('button', { name: 'Novo cartão' }));

  expect(
    screen.getByText(
      'Fechamento e vencimento definem em qual fatura cada compra entra.'
    )
  ).toBeInTheDocument();
  expect(screen.getByText(/próxima fatura/)).toBeInTheDocument();
  expect(screen.queryByText(/nessa fatura/)).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm test tests/presentation/components/credit-cards-card.spec.tsx`
Expected: FAIL — the description still says `Compras no dia do fechamento entram nessa fatura.`

- [ ] **Step 3: Rewrite the dialog description**

Replace the `DialogDescription` text:

```tsx
              Compras no dia do fechamento entram na próxima fatura.
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm test tests/presentation/components/credit-cards-card.spec.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/components/client/credit-cards-card.tsx tests/presentation/components/credit-cards-card.spec.tsx
git commit -m "fix: state the next-invoice rule in the card dialog"
```

### Task 7: Browser flows for the four defects

**Files:**
- Modify: `tests/e2e/credit-card-installments.spec.ts`
- Create: `tests/e2e/edit-entry-installments.spec.ts`
- Create: `tests/e2e/add-entry-validation.spec.ts`

**Interfaces:**
- Consumes: everything above.
- Produces: nothing.

- [ ] **Step 1: Write the failing tests**

In `credit-card-installments.spec.ts`, extend the authenticated flow: after selecting the card, assert `page.getByText(/próxima fatura/)` is visible and `page.getByText(/nessa fatura/)` has count 0.

In `add-entry-validation.spec.ts`:

```ts
test('shows the missing category in Portuguese without leaving the form', async ({
  page,
}) => {
  await page.goto('/entries/add');
  await page.getByLabel('Valor').fill('10000');
  await page.getByLabel('Descrição').fill('Sem categoria');
  await page.getByRole('button', { name: /Adicionar/ }).click();

  await expect(page.getByText('Categoria é obrigatória')).toBeVisible();
  await expect(page.getByText(/Invalid input/)).toHaveCount(0);
  await expect(page).toHaveURL(/entries\/add/);
});
```

In `edit-entry-installments.spec.ts`, with the `E2E_EMAIL`/`E2E_PASSWORD` guard:

```ts
test('reduces a 3x purchase back to a single entry', async ({ page }) => {
  // login, create a 3x purchase, open it from /entries,
  // clear the Parcelas field with fill('') and type '1',
  // save, expect /entries with the toast Transação atualizada
  // and the n/N label gone from the row
});

test('lets the parcelas field be cleared and retyped', async ({ page }) => {
  // login, open a 1x card purchase, focus Parcelas, press Backspace once,
  // expect the field to be empty, then type '2' and expect '2'
});

test('sends unauthenticated users to login instead of the edit form', async ({
  page,
}) => {
  await page.goto('/entries/00000000-0000-0000-0000-000000000000/edit');
  await expect(page).toHaveURL(/login/);
});
```

Use `page.getByLabel('Parcelas').fill('')` rather than `clear()`: `fill('')` sets the value directly and does not depend on the `1` being selected first, which is the exact behavior being fixed.

- [ ] **Step 2: Run the tests to verify they fail**

Run: `pnpm test:e2e tests/e2e/add-entry-validation.spec.ts tests/e2e/edit-entry-installments.spec.ts`
Expected: FAIL — the category message is English, the count stays `3/3`, and the field still shows `1` after Backspace.

- [ ] **Step 3: No production change expected**

Tasks 1–6 already deliver all four behaviors. If a flow still fails, fix the flow’s selectors against the real UI rather than adding production code.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `pnpm test:e2e tests/e2e/add-entry-validation.spec.ts tests/e2e/edit-entry-installments.spec.ts tests/e2e/credit-card-installments.spec.ts`
Expected: PASS. Authenticated cases run only when `E2E_EMAIL` and `E2E_PASSWORD` are set; the unauthenticated cases always run.

- [ ] **Step 5: Commit**

```bash
git add tests/e2e
git commit -m "test: cover the closing-day copy and the installment edit flow"
```

### Task 8: Verify the whole suite

- [ ] **Step 1: Run unit tests with coverage**

Run: `pnpm test --coverage`
Expected: PASS, with 90% or more on every touched file in `coverage/lcov-report/`.

- [ ] **Step 2: Type check**

Run: `pnpm type-check`
Expected: PASS.

- [ ] **Step 3: Lint**

Run: `pnpm lint`
Expected: PASS.
