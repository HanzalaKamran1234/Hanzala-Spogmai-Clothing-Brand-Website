export function formatPKR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safeAmount.toLocaleString("en-PK")}`;
}
