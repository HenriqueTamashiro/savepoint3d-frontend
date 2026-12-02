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
export type PaymentInput =
  | { method: "PIX" }
  | { method: "CARD"; cardToken: string; installments: number };
