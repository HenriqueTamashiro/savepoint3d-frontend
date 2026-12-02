import { CardData } from "../../services/card-tokenizer";
import { PaymentMethod } from "../../types/payment";

export const EMPTY_CARD: CardData = {
  number: "",
  holderName: "",
  expiry: "",
  cvv: "",
};

export type CardErrors = Partial<Record<keyof CardData, string>>;

// Mesmo limite do backend (MAX_INSTALLMENTS) e da página do produto ("10x sem juros").
export const MAX_INSTALLMENTS = 10;

// Consulta o pedido a cada 5s enquanto um Pix aguarda pagamento.
export const PIX_POLL_MS = 5000;

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  PIX: "Pix",
  CARD: "Cartão de crédito",
};

// Valor de "selectedCard" quando a pessoa vai digitar um cartão novo.
export const NEW_CARD = "new";
