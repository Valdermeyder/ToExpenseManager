export const banks = [
  { id: "city", label: "Citi" },
  { id: "santander", label: "Santander" },
  { id: "velobank", label: "Velobank" },
  { id: "revolut", label: "Revolut" },
  { id: "monobank", label: "Monobank" },
  { id: "pekao", label: "Pekao" },
  { id: "pko", label: "PKO" },
  { id: "nest", label: "Nest" },
] as const;

export type BankId = (typeof banks)[number]["id"];

export const bankIds = banks.map((bank) => bank.id);

export function isBankId(value: string): value is BankId {
  return (bankIds as string[]).includes(value);
}
