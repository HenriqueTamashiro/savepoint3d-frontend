// Formatação e validação de dados brasileiros usados no checkout.
// Regra geral: a tela mostra com máscara ("529.982.247-25"), a API recebe
// só os dígitos ("52998224725").

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

// "52998224725" → "529.982.247-25" (também funciona enquanto a pessoa digita)
export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

// Para exibir sem expor o CPF inteiro: "52998224725" → "***.982.247-**"
export function maskCpf(value: string): string {
  const digits = onlyDigits(value);
  if (digits.length !== 11) return "***";
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

// "11987654321" → "(11) 98765-4321" · "1133334444" → "(11) 3333-4444"
export function formatPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits.replace(/^(\d+)/, "($1");
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  return rest.length > split
    ? `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`
    : `(${ddd}) ${rest}`;
}

// "01310100" → "01310-100"
export function formatCep(value: string): string {
  return onlyDigits(value)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, "$1-$2");
}

// Mesma regra do backend (src/modules/common/cpf.ts): aqui serve para avisar
// cedo; quem garante é o servidor.
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const digits = cpf.split("").map(Number);
  for (const length of [9, 10]) {
    let sum = 0;
    for (let index = 0; index < length; index++) {
      sum += digits[index] * (length + 1 - index);
    }
    if (((sum * 10) % 11) % 10 !== digits[length]) return false;
  }
  return true;
}
