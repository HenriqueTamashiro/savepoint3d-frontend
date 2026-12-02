import { onlyDigits } from "../utils/br-format";

export interface CepAddress {
  street: string;
  district: string;
  city: string;
  state: string;
}

interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean | string;
}

// Busca o endereço pelo CEP no ViaCEP (serviço público e gratuito).
// Só o CEP sai do navegador; nome e CPF nunca vão para esse serviço.
// Devolve null se o CEP não existir ou o serviço estiver fora do ar: a
// pessoa ainda pode preencher o endereço à mão.
export async function fetchAddressByCep(cep: string): Promise<CepAddress | null> {
  const digits = onlyDigits(cep);
  if (digits.length !== 8) return null;
  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
    if (!response.ok) return null;
    const data = (await response.json()) as ViaCepResponse;
    if (data.erro) return null;
    return {
      street: data.logradouro ?? "",
      district: data.bairro ?? "",
      city: data.localidade ?? "",
      state: data.uf ?? "",
    };
  } catch {
    return null;
  }
}
