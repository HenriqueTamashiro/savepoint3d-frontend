export type PaymentMethod = "PIX" | "CARD";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

// Uma tentativa de pagamento, como o backend devolve (amount já convertido).
export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  provider: string;
  amount: number;
  installments: number;
  pixCopyPaste: string | null;
  pixQrCodeBase64: string | null;
  expiresAt: string | null;
  cardBrand: string | null;
  cardLastDigits: string | null;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
}

// O que o navegador manda para POST /api/orders/:orderId/payments.
// Nunca contém o número do cartão: só o token gerado pelo gateway.
// Cartão novo: saveCard = a pessoa marcou "salvar este cartão" (consentimento).
// Cartão salvo: só o id da nossa tabela; o backend confere se é do usuário.
export type PaymentInput =
  | { method: "PIX" }
  | { method: "CARD"; cardToken: string; installments: number; saveCard: boolean }
  | { method: "CARD"; savedCardId: string; installments: number };

// Resposta de GET /api/me/cards. Nunca tem número nem CVV.
export interface SavedCard {
  id: string;
  brand: string; // "visa", "master"...
  lastDigits: string; // "4242"
  expMonth: number; // 12
  expYear: number; // 2028
  createdAt: string; // data do consentimento
}
