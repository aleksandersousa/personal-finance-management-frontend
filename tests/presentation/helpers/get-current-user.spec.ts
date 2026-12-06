import type { GetStorage } from '@/data/protocols';
import type { UserModel } from '@/domain/models';
import { getCurrentUser } from '@/presentation/helpers/get-current-user';

describe('getCurrentUser', () => {
  const user: UserModel = {
    id: 'user-1',
    name: 'Ada',
    email: 'ada@example.com',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  };

  it('returns the same UserModel loaded from storage', async () => {
    const get = jest.fn().mockResolvedValue(user);
    const getStorage: GetStorage = { get };

    const result = await getCurrentUser(getStorage);

    expect(get).toHaveBeenCalledWith('user');
    expect(result).toBe(user);
  });

  it('returns null when storage has no user', async () => {
    const missing = jest.fn().mockResolvedValue(null);
    const empty = jest.fn().mockResolvedValue(undefined);

    expect(await getCurrentUser({ get: missing })).toBeNull();
    expect(await getCurrentUser({ get: empty })).toBeNull();
    expect(missing).toHaveBeenCalledWith('user');
    expect(empty).toHaveBeenCalledWith('user');
  });
});
