import { RemoteAddEntry } from '@/data/usecases/entries/remote-add-entry';
import { HttpClient } from '@/data/protocols';
import { AddEntryParams } from '@/domain/usecases';

const params: AddEntryParams = {
  amount: 10000,
  description: 'Notebook',
  issueDate: new Date('2026-03-01T12:00:00.000Z'),
  dueDate: new Date('2026-03-10T12:00:00.000Z'),
  categoryId: 'cat-1',
  accountId: 'acc-1',
  installmentCount: 3,
};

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
  installmentGroupId: 'group-1',
  installmentNumber: 1,
  installmentCount: 3,
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
};

describe('RemoteAddEntry', () => {
  it('sends installmentCount when greater than 1', async () => {
    const httpClient: HttpClient = {
      post: jest.fn().mockResolvedValue(apiEntry),
      get: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    };
    const sut = new RemoteAddEntry('/entries', httpClient);

    const result = await sut.add(params);

    expect(httpClient.post).toHaveBeenCalledWith(
      '/entries',
      expect.objectContaining({ installmentCount: 3 })
    );
    expect(result.installmentNumber).toBe(1);
    expect(result.installmentCount).toBe(3);
    expect(result.installmentGroupId).toBe('group-1');
  });

  it('omits installmentCount for à vista purchases', async () => {
    const httpClient: HttpClient = {
      post: jest.fn().mockResolvedValue({
        ...apiEntry,
        installmentGroupId: null,
        installmentNumber: null,
        installmentCount: null,
      }),
      get: jest.fn(),
      put: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    };
    const sut = new RemoteAddEntry('/entries', httpClient);

    await sut.add({ ...params, installmentCount: 1 });

    expect(httpClient.post).toHaveBeenCalledWith(
      '/entries',
      expect.not.objectContaining({ installmentCount: expect.anything() })
    );
  });
});
