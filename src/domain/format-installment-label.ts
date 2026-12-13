export const formatInstallmentLabel = (
  number: number | null | undefined,
  count: number | null | undefined
): string => {
  if (!number || !count || count <= 1) {
    return '';
  }

  return `${number}/${count}`;
};
