export function toNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (value === null || value === undefined) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sumAmounts(values: Array<unknown>): number {
  return roundMoney(values.reduce<number>((total, value) => total + toNumber(value), 0));
}

export function formatMoney(amount: number): string {
  return roundMoney(amount).toFixed(2);
}
