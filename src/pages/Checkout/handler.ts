import { useEffect, useMemo, useRef, useState, SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useBuyerForm } from "../../hooks/useBuyerForm";
import { createOrder } from "../../services/orders";
import { fetchBuyerProfile } from "../../services/profile";
import {
  BuyerForm,
  toBuyerForm,
  toBuyerProfile,
} from "../../utils/buyer-form";
import { CheckoutProps } from "./interface";

export function useCheckout({
  cart,
  products,
  couponCode,
  onComplete,
}: CheckoutProps) {
  const navigate = useNavigate();
  const buyer = useBuyerForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // true enquanto o formulário mostra os dados salvos, resumidos.
  const [usingSaved, setUsingSaved] = useState(false);
  // Se a pessoa começou a digitar antes da resposta chegar, não sobrescreve.
  const touched = useRef(false);

  useEffect(() => {
    fetchBuyerProfile()
      .then((profile) => {
        if (!profile || touched.current) return;
        buyer.reset(toBuyerForm(profile));
        setUsingSaved(true);
      })
      // Sem dados salvos (ou falha de rede): segue com o formulário vazio.
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir a página
  }, []);

  const lines = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = products.find((item) => item.id === line.id);
        return product
          ? [{ ...line, product, lineTotal: product.price * line.qty }]
          : [];
      }),
    [cart, products],
  );
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const discount = couponCode === "SAVE10" ? subtotal * 0.1 : 0;
  const total = subtotal - discount;

  function setField(field: keyof BuyerForm, value: string) {
    touched.current = true;
    buyer.setField(field, value);
  }

  // "Alterar": abre o formulário com os dados salvos para editar.
  function editSaved() {
    touched.current = true;
    setUsingSaved(false);
  }

  // "Usar outros dados": começa do zero (ex.: presente para outra pessoa).
  function clearSaved() {
    touched.current = true;
    buyer.reset();
    setUsingSaved(false);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!buyer.validate()) {
      // Dados salvos que não passam mais na validação: abre o formulário
      // para a pessoa ver o que corrigir.
      setUsingSaved(false);
      setError("Revise os campos destacados.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { customer, shipping } = toBuyerProfile(buyer.form);
      const order = await createOrder(cart, couponCode, customer, {
        ...shipping,
        complement: shipping.complement || undefined,
      });
      onComplete();
      navigate(`/pedido/${order.id}/pagamento`, { replace: true });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Não foi possível finalizar o pedido.",
      );
    } finally {
      setLoading(false);
    }
  }

  return {
    lines,
    subtotal,
    discount,
    total,
    form: buyer.form,
    errors: buyer.errors,
    cepStatus: buyer.cepStatus,
    loading,
    error,
    usingSaved,
    setField,
    editSaved,
    clearSaved,
    submit,
  };
}
