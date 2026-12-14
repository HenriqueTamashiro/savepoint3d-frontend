import { Payment, PaymentInput, SavedCard } from "../types/payment";
import { authenticatedRequest, normalizePayment } from "./orders";

// POST /api/orders/:orderId/payments
// Pix → devolve o código copia-e-cola; cartão → devolve aprovado/recusado.
export async function createPayment(
  orderId: string,
  input: PaymentInput,
): Promise<Payment> {
  const response = await authenticatedRequest(
    `/api/orders/${encodeURIComponent(orderId)}/payments`,
    {
      method: "POST",
      body: JSON.stringify(input),
      ...(input.method === "PIX" && {
        signal: AbortSignal.timeout(30000),
        retryUnauthorized: false,
      }),
    },
  );
  return normalizePayment((await response.json()) as Payment);
}

// Só existe com o gateway de teste (PAYMENT_PROVIDER=fake) fora de produção.
export async function simulatePixPaid(paymentId: string): Promise<Payment> {
  const response = await authenticatedRequest(
    `/api/payments/${encodeURIComponent(paymentId)}/simulate-paid`,
    { method: "POST" },
  );
  return normalizePayment((await response.json()) as Payment);
}

// GET /api/me/cards: cartões salvos do usuário logado.
export async function fetchSavedCards(): Promise<SavedCard[]> {
  const response = await authenticatedRequest("/api/me/cards");
  return (await response.json()) as SavedCard[];
}

// DELETE /api/me/cards/:cardId → 204 (sem corpo, por isso não lemos json).
export async function deleteSavedCard(cardId: string): Promise<void> {
  await authenticatedRequest(`/api/me/cards/${encodeURIComponent(cardId)}`, {
    method: "DELETE",
  });
}
