import { isRedirectError } from '@/presentation/helpers/is-redirect-error';

describe('isRedirectError', () => {
  it('returns false for values that are not a NEXT_REDIRECT digest', () => {
    expect(isRedirectError(null)).toBe(false);
    expect(isRedirectError(undefined)).toBe(false);
    expect(isRedirectError('NEXT_REDIRECT')).toBe(false);
    expect(isRedirectError(1)).toBe(false);
    expect(isRedirectError({})).toBe(false);
    expect(isRedirectError({ digest: 1 })).toBe(false);
    expect(isRedirectError({ digest: 'OTHER' })).toBe(false);
  });

  it('returns true when digest starts with NEXT_REDIRECT', () => {
    expect(isRedirectError({ digest: 'NEXT_REDIRECT' })).toBe(true);
    expect(isRedirectError({ digest: 'NEXT_REDIRECT;abc' })).toBe(true);
  });
});
