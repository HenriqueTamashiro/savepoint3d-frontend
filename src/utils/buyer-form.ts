// Formulário do comprador (nome, CPF, celular, endereço), usado no checkout
// e na edição em Minha conta → Meus dados.
import { BuyerProfile } from "../types/order";
import {
  formatCep,
  formatCpf,
  formatPhone,
  isValidCpf,
  onlyDigits,
} from "./br-format";

// Estado inicial. Tudo string porque é o que os <input> devolvem;
// CPF, telefone e CEP ficam com máscara na tela.
export const EMPTY_BUYER = {
  name: "",
  cpf: "",
  phone: "",
  zip: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

export type BuyerForm = typeof EMPTY_BUYER;

// Uma mensagem por campo com problema: { cpf: "CPF inválido" }
export type BuyerErrors = Partial<Record<keyof BuyerForm, string>>;

// prettier-ignore
export const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

// Campos que ganham máscara enquanto a pessoa digita.
export const BUYER_MASKS: Partial<
  Record<keyof BuyerForm, (value: string) => string>
> = {
  cpf: formatCpf,
  phone: formatPhone,
  zip: formatCep,
};

// API (só dígitos) → formulário (com máscara).
export function toBuyerForm({ customer, shipping }: BuyerProfile): BuyerForm {
  return {
    name: customer.name,
    cpf: formatCpf(customer.cpf),
    phone: formatPhone(customer.phone),
    zip: formatCep(shipping.zip),
    street: shipping.street,
    number: shipping.number,
    complement: shipping.complement,
    district: shipping.district,
    city: shipping.city,
    state: shipping.state,
  };
}

// Formulário → API: tira máscaras e espaços das pontas.
export function toBuyerProfile(form: BuyerForm): BuyerProfile {
  return {
    customer: {
      name: form.name.trim(),
      cpf: onlyDigits(form.cpf),
      phone: onlyDigits(form.phone),
    },
    shipping: {
      zip: onlyDigits(form.zip),
      street: form.street.trim(),
      number: form.number.trim(),
      complement: form.complement.trim(),
      district: form.district.trim(),
      city: form.city.trim(),
      state: form.state,
    },
  };
}

// Validação na tela: avisa cedo. Quem garante de verdade é o backend.
export function validateBuyer(form: BuyerForm): BuyerErrors {
  const errors: BuyerErrors = {};
  if (form.name.trim().length < 3) errors.name = "Informe o nome completo";
  if (!isValidCpf(form.cpf)) errors.cpf = "CPF inválido";
  const phone = onlyDigits(form.phone);
  if (phone.length < 10 || phone.length > 11) errors.phone = "Telefone com DDD";
  if (onlyDigits(form.zip).length !== 8) errors.zip = "CEP com 8 dígitos";
  if (form.street.trim().length < 2) errors.street = "Informe a rua";
  if (!form.number.trim()) errors.number = "Informe o número";
  if (form.district.trim().length < 2) errors.district = "Informe o bairro";
  if (form.city.trim().length < 2) errors.city = "Informe a cidade";
  if (
    !BRAZILIAN_STATES.includes(form.state as (typeof BRAZILIAN_STATES)[number])
  )
    errors.state = "Escolha a UF";
  return errors;
}
