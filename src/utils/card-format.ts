import { onlyDigits } from "./br-format";

// "4242424242424242" → "4242 4242 4242 4242"
export function formatCardNumber(value: string): string {
  return onlyDigits(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

// "1229" → "12/29"
export function formatExpiry(value: string): string {
  return onlyDigits(value)
    .slice(0, 4)
    .replace(/^(\d{2})(\d)/, "$1/$2");
}

// Algoritmo de Luhn: o último dígito do cartão confere os outros.
// Pega erro de digitação antes de chamar o gateway.
// "4242 4242 4242 4242" → true · "4242 4242 4242 4241" → false
export function isValidCardNumber(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index]);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

// "12/29" → true se ainda não passou do fim de dezembro de 2029.
export function isValidExpiry(value: string, now = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  // new Date(ano, mês, 1) com mês 1-based = primeiro dia do mês SEGUINTE
  return new Date(year, month, 1) > now;
}

// Cartão salvo vale até o fim do mês impresso: 12/2028 vence em 01/01/2029.
export function isCardExpired(
  card: { expMonth: number; expYear: number },
  now = new Date(),
): boolean {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return (
    card.expYear < year || (card.expYear === year && card.expMonth < month)
  );
}

const BRAND_LABELS: Record<string, string> = {
  visa: "Visa",
  master: "Mastercard",
  amex: "American Express",
  elo: "Elo",
  hipercard: "Hipercard",
};

// "master" → "Mastercard"; bandeira desconhecida → "Cartão"
export function cardBrandLabel(brand: string): string {
  return BRAND_LABELS[brand] ?? "Cartão";
}

// { brand: "visa", lastDigits: "4242", expMonth: 3, expYear: 2028 } → "Visa •••• 4242 · 03/28"
export function describeCard(card: {
  brand: string;
  lastDigits: string;
  expMonth: number;
  expYear: number;
}): string {
  const month = String(card.expMonth).padStart(2, "0");
  const year = String(card.expYear).slice(-2);
  return `${cardBrandLabel(card.brand)} •••• ${card.lastDigits} · ${month}/${year}`;
}
