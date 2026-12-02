import { useEffect, useState, SubmitEvent } from "react";
import { useBuyerForm } from "../../../hooks/useBuyerForm";
import { deleteSavedCard, fetchSavedCards } from "../../../services/payments";
import {
  fetchBuyerProfile,
  updateBuyerProfile,
} from "../../../services/profile";
import { BuyerProfile, Order } from "../../../types/order";
import { SavedCard } from "../../../types/payment";
import { toBuyerForm, toBuyerProfile } from "../../../utils/buyer-form";

function errorMessage(reason: unknown, fallback: string) {
  return reason instanceof Error ? reason.message : fallback;
}

// Cópia eletrônica dos dados do titular (LGPD art. 19, § 3º): JSON, um
// formato que ele pode abrir e reaproveitar. Gerada no navegador, a partir
// do que a própria pessoa já recebeu da API; nada é enviado a terceiros.
export function downloadMyData(
  profile: BuyerProfile | null,
  cards: SavedCard[],
  orders: Order[],
) {
  const data = {
    geradoEm: new Date().toISOString(),
    comprador: profile?.customer ?? null,
    enderecoDeEntrega: profile?.shipping ?? null,
    cartoesSalvos: cards.map((card) => ({
      bandeira: card.brand,
      ultimosDigitos: card.lastDigits,
      validade: `${String(card.expMonth).padStart(2, "0")}/${card.expYear}`,
      salvoEm: card.createdAt,
    })),
    pedidos: orders.map((order) => ({
      id: order.id,
      data: order.createdAt,
      status: order.status,
      total: order.total,
      itens: order.items.map((item) => ({
        nome: item.name,
        quantidade: item.quantity,
        precoUnitario: item.unitPrice,
      })),
    })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "meus-dados-savepoint3d.json";
  link.click();
  // Libera a memória do arquivo temporário depois que o download começou.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useMyData() {
  const [profile, setProfile] = useState<BuyerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCpf, setShowCpf] = useState(false);

  // Edição dos dados do comprador
  const buyer = useBuyerForm();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");

  // Cartões salvos
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [cardsError, setCardsError] = useState("");
  // Cartão com a confirmação "Remover?" aberta, e o que está sendo removido.
  const [confirmingCard, setConfirmingCard] = useState<string | null>(null);
  const [removingCard, setRemovingCard] = useState<string | null>(null);

  useEffect(() => {
    // As duas buscas correm em paralelo; uma falhar não esconde a outra.
    Promise.allSettled([fetchBuyerProfile(), fetchSavedCards()])
      .then(([profileResult, cardsResult]) => {
        if (profileResult.status === "fulfilled")
          setProfile(profileResult.value);
        else
          setError(
            errorMessage(
              profileResult.reason,
              "Não foi possível carregar seus dados.",
            ),
          );
        if (cardsResult.status === "fulfilled") setCards(cardsResult.value);
        else
          setCardsError(
            errorMessage(
              cardsResult.reason,
              "Não foi possível carregar seus cartões.",
            ),
          );
      })
      .finally(() => setLoading(false));
  }, []);

  function startEdit() {
    // Abre com os dados atuais (ou vazio, para quem ainda não tem cadastro).
    buyer.reset(profile ? toBuyerForm(profile) : undefined);
    setSaveError("");
    setNotice("");
    setEditing(true);
  }

  function cancelEdit() {
    buyer.reset();
    setEditing(false);
  }

  async function saveProfile(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!buyer.validate()) {
      setSaveError("Revise os campos destacados.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const saved = await updateBuyerProfile(toBuyerProfile(buyer.form));
      setProfile(saved);
      setEditing(false);
      setShowCpf(false);
      buyer.reset();
      setNotice("Dados atualizados. Eles já aparecem na sua próxima compra.");
    } catch (reason) {
      setSaveError(errorMessage(reason, "Não foi possível salvar seus dados."));
    } finally {
      setSaving(false);
    }
  }

  async function removeCard(cardId: string) {
    setRemovingCard(cardId);
    setCardsError("");
    try {
      await deleteSavedCard(cardId);
      setCards((current) => current.filter((card) => card.id !== cardId));
      setConfirmingCard(null);
    } catch (reason) {
      setCardsError(errorMessage(reason, "Não foi possível remover o cartão."));
    } finally {
      setRemovingCard(null);
    }
  }

  return {
    profile,
    loading,
    error,
    showCpf,
    toggleCpf: () => setShowCpf((current) => !current),
    buyer,
    editing,
    saving,
    saveError,
    notice,
    startEdit,
    cancelEdit,
    saveProfile,
    cards,
    cardsError,
    confirmingCard,
    setConfirmingCard,
    removingCard,
    removeCard,
  };
}
