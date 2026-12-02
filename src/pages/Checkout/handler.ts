import { useMemo, useRef, useState, SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAddressByCep } from "../../services/cep";
import { createOrder } from "../../services/orders";
import {
  formatCep,
  formatCpf,
  formatPhone,
  isValidCpf,
  onlyDigits,
} from "../../utils/br-format";
import {
  BRAZILIAN_STATES,
  BuyerErrors,
  BuyerForm,
  CheckoutProps,
  EMPTY_BUYER,
} from "./interface";

// Campos que ganham máscara enquanto a pessoa digita.
const MASKS: Partial<Record<keyof BuyerForm, (value: string) => string>> = {
  cpf: formatCpf,
  phone: formatPhone,
  zip: formatCep,
};

// Validação na tela: avisa cedo. Quem garante de verdade é o backend.
export function validateBuyer(form: BuyerForm): BuyerErrors {
  const errors: BuyerErrors = {};
  if (form.name.trim().length < 3) errors.name = "Informe o nome completo";
  if (!isValidCpf(form.cpf)) errors.cpf = "CPF inválido";
  const phone = onlyDigits(form.phone);
  if (phone.length < 10 || phone.length > 11)
    errors.phone = "Telefone com DDD";
  if (onlyDigits(form.zip).length !== 8) errors.zip = "CEP com 8 dígitos";
  if (form.street.trim().length < 2) errors.street = "Informe a rua";
  if (!form.number.trim()) errors.number = "Informe o número";
  if (form.district.trim().length < 2) errors.district = "Informe o bairro";
  if (form.city.trim().length < 2) errors.city = "Informe a cidade";
  if (!BRAZILIAN_STATES.includes(form.state as (typeof BRAZILIAN_STATES)[number]))
    errors.state = "Escolha a UF";
  return errors;
}

export function useCheckout({
  cart,
  products,
  couponCode,
  onComplete,
}: CheckoutProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<BuyerForm>(EMPTY_BUYER);
  const [errors, setErrors] = useState<BuyerErrors>({});
  const [cepStatus, setCepStatus] = useState<"idle" | "loading" | "notFound">(
    "idle",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Guarda o último CEP pesquisado: se a pessoa digitar outro antes da
  // resposta chegar, a resposta antiga é ignorada.
  const lastCep = useRef("");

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

  async function lookupCep(cep: string) {
    lastCep.current = cep;
    setCepStatus("loading");
    const address = await fetchAddressByCep(cep);
    if (lastCep.current !== cep) return;
    if (!address) {
      setCepStatus("notFound");
      return;
    }
    setCepStatus("idle");
    // Só preenche o que veio; não apaga o que a pessoa já digitou.
    setForm((current) => ({
      ...current,
      street: address.street || current.street,
      district: address.district || current.district,
      city: address.city || current.city,
      state: address.state || current.state,
    }));
    setErrors((current) => ({
      ...current,
      street: undefined,
      district: undefined,
      city: undefined,
      state: undefined,
    }));
  }

  function setField(field: keyof BuyerForm, rawValue: string) {
    const mask = MASKS[field];
    const value = mask ? mask(rawValue) : rawValue;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (field === "zip") {
      const digits = onlyDigits(value);
      if (digits.length === 8 && digits !== lastCep.current) void lookupCep(digits);
    }
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateBuyer(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setError("Revise os campos destacados.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const order = await createOrder(
        cart,
        couponCode,
        {
          name: form.name.trim(),
          cpf: onlyDigits(form.cpf),
          phone: onlyDigits(form.phone),
        },
        {
          zip: onlyDigits(form.zip),
          street: form.street.trim(),
          number: form.number.trim(),
          complement: form.complement.trim() || undefined,
          district: form.district.trim(),
          city: form.city.trim(),
          state: form.state,
        },
      );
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
    form,
    errors,
    cepStatus,
    loading,
    error,
    setField,
    submit,
  };
}
