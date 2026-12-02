import { CartLine, Product } from "../../types/product";

export interface CheckoutProps {
  cart: CartLine[];
  products: Product[];
  couponCode: string;
  onComplete: () => void;
}

// Estado inicial do formulário do comprador. Tudo string porque é o que
// os <input> devolvem; CPF, telefone e CEP ficam com máscara na tela.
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

export const BRAZILIAN_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;
