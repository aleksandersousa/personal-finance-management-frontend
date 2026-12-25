import { RemoteUpdateEntry } from '@/data/usecases/entries/remote-update-entry';
import { HttpClient } from '@/data/protocols';
import { UpdateEntryParams } from '@/domain/usecases';

const apiEntry = {
  id: 'entry-1',
  recurrenceId: null,
  userId: 'user-1',
  categoryId: 'cat-1',
  description: 'Notebook',
  amount: 3333,
  issueDate: '2026-03-01T12:00:00.000Z',
  dueDate: '2026-03-10T12:00:00.000Z',
  isPaid: false,
  entryType: 'EXPENSE' as const,
  categoryName: 'Casa',
  statementId: 'st-1',
  accountId: 'acc-1',
  accountName: 'Nubank',
  installmentGroupId: null,
  installmentNumber: null,
  installmentCount: null,
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
};

const makeParams = (
  overrides: Partial<UpdateEntryParams> = {}
): UpdateEntryParams => ({
  id: 'entry-1',
  description: 'Notebook',
  amount: 3333,
  issueDate: new Date('2026-03-01T12:00:00.000Z'),
  dueDate: new Date('2026-03-10T12:00:00.000Z'),
  categoryId: 'cat-1',
  accountId: 'acc-1',
  ...overrides,
});

const makeSut = () => {
  const httpClient: HttpClient = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn().mockResolvedValue(apiEntry),
    patch: jest.fn(),
    delete: jest.fn(),
  };
  const sut = new RemoteUpdateEntry('any_url', httpClient);
  return { sut, httpClient };
};

describe('RemoteUpdateEntry', () => {
  it('sends installmentCount 1 so the count can go back to à vista', async () => {
    const { sut, httpClient } = makeSut();

    await sut.update(makeParams({ installmentCount: 1 }));

    expect(httpClient.put).toHaveBeenCalledWith(
      'any_url/entry-1',
      expect.objectContaining({ installmentCount: 1 })
    );
  });

  it('sends installmentCount greater than 1', async () => {
    const { sut, httpClient } = makeSut();

    await sut.update(makeParams({ installmentCount: 3 }));

    expect(httpClient.put).toHaveBeenCalledWith(
      'any_url/entry-1',
      expect.objectContaining({ installmentCount: 3 })
    );
  });

  it('omits installmentCount when it is undefined', async () => {
    const { sut, httpClient } = makeSut();

    await sut.update(makeParams({ installmentCount: undefined }));

    const body = (httpClient.put as jest.Mock).mock.calls[0][1];
    expect(body).not.toHaveProperty('installmentCount');
  });

  it('keeps the remaining body fields unchanged', async () => {
    const { sut, httpClient } = makeSut();

    await sut.update(makeParams({ installmentCount: 1 }));

    expect(httpClient.put).toHaveBeenCalledWith('any_url/entry-1', {
      description: 'Notebook',
      amount: 3333,
      issueDate: '2026-03-01T12:00:00.000Z',
      dueDate: '2026-03-10T12:00:00.000Z',
      categoryId: 'cat-1',
      recurrenceId: undefined,
      recurrenceType: undefined,
      accountId: 'acc-1',
      installmentCount: 1,
    });
  });
});
