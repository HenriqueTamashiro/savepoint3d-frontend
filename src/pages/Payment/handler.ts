import { useEffect, useRef, useState, SubmitEvent } from "react";
import { CardData, cardTokenizer } from "../../services/card-tokenizer";
import { fetchOrder, OrderRequestError } from "../../services/orders";
import {
  createPayment,
  fetchSavedCards,
  simulatePixPaid,
} from "../../services/payments";
import { Order } from "../../types/order";
import { Payment, PaymentMethod, SavedCard } from "../../types/payment";
import {
  formatCardNumber,
  formatExpiry,
  isCardExpired,
  isValidCardNumber,
  isValidExpiry,
} from "../../utils/card-format";
import { onlyDigits } from "../../utils/br-format";
import { CardErrors, EMPTY_CARD, NEW_CARD, PIX_POLL_MS } from "./interface";

function errorMessage(reason: unknown, fallback: string) {
  return reason instanceof Error ? reason.message : fallback;
}

export function validateCard(card: CardData): CardErrors {
  const errors: CardErrors = {};
  if (!isValidCardNumber(card.number))
    errors.number = "Número de cartão inválido";
  if (card.holderName.trim().length < 3)
    errors.holderName = "Nome como está no cartão";
  if (!isValidExpiry(card.expiry)) errors.expiry = "Validade inválida";
  if (!/^\d{3,4}$/.test(card.cvv)) errors.cvv = "CVV com 3 ou 4 dígitos";
  return errors;
}

// "2026-12-02T18:30:00Z" e agora → "12:41" (minutos:segundos restantes)
export function formatRemaining(expiresAt: string | null, now: number) {
  if (!expiresAt) return "";
  const seconds = Math.max(0, Math.floor((Date.parse(expiresAt) - now) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function usablePix(payment: Payment, now: number) {
  return (
    payment.method === "PIX" &&
    payment.status === "PENDING" &&
    !!payment.pixCopyPaste &&
    !!payment.expiresAt &&
    Date.parse(payment.expiresAt) > now
  );
}

function resolved(order: Order, time: number) {
  return (
    order.status !== "PENDING" ||
    order.payments?.some(
      (payment) => payment.status === "PAID" || usablePix(payment, time),
    )
  );
}

// Guarda só o aviso por pedido, inclusive se a aba recarregar durante o POST.
function pixWarning(orderId: string, active?: boolean) {
  const key = `savepoint3d:pix:${orderId}`;
  try {
    if (active === true) sessionStorage.setItem(key, "1");
    if (active === false) sessionStorage.removeItem(key);
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function usePayment(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState<PaymentMethod>("PIX");
  const [card, setCard] = useState<CardData>(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<CardErrors>({});
  const [installments, setInstallments] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const sendingPix = useRef(false);
  const [uncertain, setUncertain] = useState(false);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [savedCards, setSavedCards] = useState<SavedCard[]>([]);
  // id do cartão salvo escolhido, ou NEW_CARD para digitar um cartão.
  const [selectedCard, setSelectedCard] = useState<string>(NEW_CARD);
  // Consentimento para salvar: começa desmarcado (LGPD art. 8º: precisa ser
  // manifestação de vontade do titular; caixa pré-marcada não é escolha).
  const [saveCard, setSaveCard] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchOrder(orderId, controller.signal)
      .then((current) => {
        if (controller.signal.aborted) return;
        const latest = current.payments?.[0];
        const time = Date.now();
        // Uma falha de comunicação pode ficar como FAILED mesmo com cobrança.
        const unresolved =
          latest?.method === "PIX" &&
          (latest.status === "FAILED" ||
            (latest.status === "PENDING" &&
              (!latest.expiresAt || !latest.pixCopyPaste)));
        if (resolved(current, time)) {
          pixWarning(orderId, false);
        } else {
          setUncertain(unresolved || pixWarning(orderId));
        }
        setNow(time);
        setOrder(current);
      })
      .catch((reason) => {
        if (!controller.signal.aborted)
          setError(errorMessage(reason, "Pedido não encontrado."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [orderId]);

  useEffect(() => {
    fetchSavedCards()
      .then((cards) => {
        setSavedCards(cards);
        const usable = cards.find((card) => !isCardExpired(card));
        if (usable) setSelectedCard(usable.id);
      })
      // Sem cartões salvos (ou falha): segue com o formulário de cartão novo.
      .catch(() => undefined);
  }, []);

  const payments = order?.payments ?? [];
  const paid =
    !!order &&
    (order.status !== "PENDING" ||
      payments.some((payment) => payment.status === "PAID"));
  // O Pix ainda válido mais recente (a lista vem do mais novo para o mais velho).
  const pendingPix = payments.find((payment) => usablePix(payment, now));

  // Enquanto houver Pix aguardando: relógio de 1s para a contagem regressiva
  // e consulta ao pedido a cada 5s para descobrir se o webhook confirmou.
  const waitingPix = !!pendingPix && !paid;
  useEffect(() => {
    if (!waitingPix) return;
    const clock = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(() => {
      fetchOrder(orderId)
        .then(setOrder)
        .catch(() => undefined);
    }, PIX_POLL_MS);
    // Limpeza: sem isso, os intervalos continuam rodando depois que a
    // pessoa sai da página (ou quando o Pix é pago).
    return () => {
      clearInterval(clock);
      clearInterval(poll);
    };
  }, [waitingPix, orderId]);

  async function refresh() {
    setOrder(await fetchOrder(orderId));
  }

  async function generatePix() {
    if (
      !order ||
      sendingPix.current ||
      submitting ||
      uncertain ||
      pendingPix ||
      paid
    )
      return;
    sendingPix.current = true;
    setSubmitting(true);
    setError("");
    pixWarning(orderId, true);
    try {
      const pix = await createPayment(orderId, { method: "PIX" });
      const time = Date.now();
      if (!usablePix(pix, time) && pix.status !== "PAID") {
        setUncertain(true);
        return;
      }
      pixWarning(orderId, false);
      setNow(time);
      setOrder({
        ...order,
        payments: [pix, ...payments.filter((p) => p.id !== pix.id)],
      });
    } catch (reason) {
      if (
        reason instanceof OrderRequestError &&
        ((reason.status < 500 && reason.status !== 408) ||
          (reason.status === 503 &&
            reason.message === "O pagamento online ainda não está disponível"))
      ) {
        pixWarning(orderId, false);
        setError(
          reason.status === 401 ? "Faça login para continuar." : reason.message,
        );
      } else {
        setUncertain(true);
      }
    } finally {
      sendingPix.current = false;
      setSubmitting(false);
    }
  }

  function clearWarning() {
    pixWarning(orderId, false);
    setUncertain(false);
    setChecked(false);
    setError("");
  }

  async function checkOrder() {
    if (submitting) return;
    setSubmitting(true);
    setChecked(false);
    setError("");
    try {
      const current = await fetchOrder(orderId, AbortSignal.timeout(15000));
      const time = Date.now();
      setNow(time);
      setOrder(current);
      if (resolved(current, time)) {
        clearWarning();
      } else {
        setChecked(true);
      }
    } catch {
      setError(
        "Não foi possível consultar o pedido agora. Confira sua conexão ou fale com a loja.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyPix() {
    if (!pendingPix?.pixCopyPaste) return;
    try {
      await navigator.clipboard.writeText(pendingPix.pixCopyPaste);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError(
        "Não foi possível copiar. Selecione o código e copie manualmente.",
      );
    }
  }

  async function simulatePaid() {
    if (!pendingPix) return;
    try {
      await simulatePixPaid(pendingPix.id);
      await refresh();
    } catch (reason) {
      setError(errorMessage(reason, "Simulação indisponível."));
    }
  }

  const MASKS: Partial<Record<keyof CardData, (value: string) => string>> = {
    number: formatCardNumber,
    expiry: formatExpiry,
    cvv: (value) => onlyDigits(value).slice(0, 4),
    holderName: (value) => value.toUpperCase(),
  };

  function setCardField(field: keyof CardData, rawValue: string) {
    const mask = MASKS[field];
    setCard((current) => ({
      ...current,
      [field]: mask ? mask(rawValue) : rawValue,
    }));
    setCardErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function payWithCard(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || uncertain || paid) return;
    const usingSaved = selectedCard !== NEW_CARD;
    if (!usingSaved) {
      const found = validateCard(card);
      setCardErrors(found);
      if (Object.keys(found).length > 0) return;
    }

    setSubmitting(true);
    setError("");
    try {
      const payment = usingSaved
        ? // Cartão salvo: só o id vai para o backend, que confere o dono.
          await createPayment(orderId, {
            method: "CARD",
            savedCardId: selectedCard,
            installments,
          })
        : await payWithNewCard();
      if (payment.status === "FAILED") {
        setError(
          payment.failureReason ?? "Pagamento recusado. Tente outro cartão.",
        );
      } else {
        // Limpa os dados do cartão da memória da página assim que possível.
        setCard(EMPTY_CARD);
      }
      await refresh();
    } catch (reason) {
      setError(errorMessage(reason, "Não foi possível pagar com cartão."));
    } finally {
      setSubmitting(false);
    }
  }

  async function payWithNewCard() {
    // 1. O navegador troca os dados do cartão por um token (SDK do gateway).
    const { token } = await cardTokenizer.tokenize(card);
    // 2. Só o token vai para o nosso backend, que cobra no gateway.
    return createPayment(orderId, {
      method: "CARD",
      cardToken: token,
      installments,
      saveCard,
    });
  }

  function chooseMethod(next: PaymentMethod) {
    if (submitting || uncertain) return;
    setMethod(next);
    setError("");
  }

  return {
    order,
    loading,
    paid,
    method,
    pendingPix,
    remaining: formatRemaining(pendingPix?.expiresAt ?? null, now),
    card,
    cardErrors,
    installments,
    submitting,
    error,
    copied,
    chooseMethod,
    generatePix,
    uncertain,
    checked,
    checkOrder,
    clearWarning,
    copyPix,
    simulatePaid,
    setCardField,
    setInstallments,
    payWithCard,
    savedCards,
    selectedCard,
    setSelectedCard,
    saveCard,
    setSaveCard,
  };
}
