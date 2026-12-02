import { BuyerProfile } from "../types/order";
import { authenticatedRequest } from "./orders";

// GET /api/me/buyer-profile: dados do comprador do usuário logado.
// O backend responde com corpo vazio quando não há nada cadastrado, por isso
// lemos como texto antes de converter (response.json() quebraria com "").
export async function fetchBuyerProfile(): Promise<BuyerProfile | null> {
  const response = await authenticatedRequest("/api/me/buyer-profile");
  const text = await response.text();
  return text ? (JSON.parse(text) as BuyerProfile | null) : null;
}

// PUT /api/me/buyer-profile: corrige os dados (CPF, telefone e CEP só com dígitos).
export async function updateBuyerProfile(
  profile: BuyerProfile,
): Promise<BuyerProfile> {
  const response = await authenticatedRequest("/api/me/buyer-profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
  return (await response.json()) as BuyerProfile;
}
