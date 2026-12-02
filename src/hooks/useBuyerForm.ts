import { useRef, useState } from "react";
import { fetchAddressByCep } from "../services/cep";
import { onlyDigits } from "../utils/br-format";
import {
  BUYER_MASKS,
  BuyerErrors,
  BuyerForm,
  EMPTY_BUYER,
  validateBuyer,
} from "../utils/buyer-form";

export type CepStatus = "idle" | "loading" | "notFound";

// Estado do formulário do comprador: valores, erros, máscaras e busca de CEP.
// Quem usa (checkout, Meus dados) decide o que fazer ao enviar.
export function useBuyerForm() {
  const [form, setForm] = useState<BuyerForm>(EMPTY_BUYER);
  const [errors, setErrors] = useState<BuyerErrors>({});
  const [cepStatus, setCepStatus] = useState<CepStatus>("idle");
  // Guarda o último CEP pesquisado: se a pessoa digitar outro antes da
  // resposta chegar, a resposta antiga é ignorada.
  const lastCep = useRef("");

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
    const mask = BUYER_MASKS[field];
    const value = mask ? mask(rawValue) : rawValue;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (field === "zip") {
      const digits = onlyDigits(value);
      if (digits.length === 8 && digits !== lastCep.current)
        void lookupCep(digits);
    }
  }

  // Troca todos os valores (dados salvos, ou EMPTY_BUYER para limpar).
  // O CEP carregado conta como "já pesquisado" para não buscar de novo.
  function reset(values: BuyerForm = EMPTY_BUYER) {
    lastCep.current = onlyDigits(values.zip);
    setForm(values);
    setErrors({});
    setCepStatus("idle");
  }

  // Mostra os erros e devolve true se está tudo certo.
  function validate() {
    const found = validateBuyer(form);
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  return { form, errors, cepStatus, setField, reset, validate };
}
