import { Payment, PaymentInput } from "../types/payment";
import { authenticatedRequest, normalizePayment } from "./orders";

// POST /api/orders/:orderId/payments
// Pix → devolve o código copia-e-cola; cartão → devolve aprovado/recusado.
export async function createPayment(
  orderId: string,
  input: PaymentInput,
): Promise<Payment> {
  const response = await authenticatedRequest(
    `/api/orders/${encodeURIComponent(orderId)}/payments`,
    { method: "POST", body: JSON.stringify(input) },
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
