import { onlyDigits } from "../utils/br-format";

// O que a pessoa digita no formulário de cartão.
export interface CardData {
  number: string;
  holderName: string;
  expiry: string; // "MM/AA"
  cvv: string;
}

export interface CardToken {
  token: string;
  brand: string;
  lastDigits: string;
}

// "Porta" do lado do navegador: transforma os dados do cartão num token.
// 🔒 O número do cartão nunca vai para o nosso backend, só o token.
// Ao escolher o gateway, troque fakeCardTokenizer pela versão que usa o SDK
// dele (ex.: Mercado Pago "createCardToken", Pagar.me "tokenizecard").
export interface CardTokenizer {
  tokenize(card: CardData): Promise<CardToken>;
}

export function detectCardBrand(number: string): string {
  const digits = onlyDigits(number);
  if (/^4/.test(digits)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "master";
  if (/^3[47]/.test(digits)) return "amex";
  if (
    /^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(
      digits,
    )
  )
    return "elo";
  if (/^(606282|3841)/.test(digits)) return "hipercard";
  return "cartao";
}

// Tokenizador de teste: nada sai do navegador.
// Cartão terminado em 0002 → recusado; qualquer outro → aprovado.
export const fakeCardTokenizer: CardTokenizer = {
  async tokenize(card) {
    const digits = onlyDigits(card.number);
    const brand = detectCardBrand(digits);
    const lastDigits = digits.slice(-4);
    const outcome = lastDigits === "0002" ? "declined" : "approved";
    // Simula a latência do SDK real
    await new Promise((resolve) => setTimeout(resolve, 400));
    // A validade vai no token para o gateway fake poder "salvar" o cartão
    // (um gateway real descobre a validade pelo próprio token).
    const [month, year] = card.expiry.split("/");
    return {
      token: `fake_tok.${outcome}.${brand}.${lastDigits}.${month}.${year}`,
      brand,
      lastDigits,
    };
  },
};

export const cardTokenizer: CardTokenizer = fakeCardTokenizer;
