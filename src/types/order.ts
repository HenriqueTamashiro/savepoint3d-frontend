import type { Payment } from "./payment";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PRODUCING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  // Pedidos antigos não têm esses dados, por isso podem vir null.
  customerName: string | null;
  customerCpf: string | null;
  customerPhone: string | null;
  shippingZip: string | null;
  shippingStreet: string | null;
  shippingNumber: string | null;
  shippingComplement: string | null;
  shippingDistrict: string | null;
  shippingCity: string | null;
  shippingState: string | null;
  // Só vem em GET /api/orders/:id (mais recente primeiro).
  payments?: Payment[];
}

// Dados do comprador enviados ao criar o pedido (CPF/telefone/CEP só com dígitos).
export interface OrderCustomerInput {
  name: string;
  cpf: string;
  phone: string;
}

// Resposta de GET /api/me/buyer-profile e corpo de PUT /api/me/buyer-profile.
// Na resposta, complement vem sempre (string vazia quando não há).
export interface BuyerProfile {
  customer: OrderCustomerInput;
  shipping: Required<ShippingAddressInput>;
}

export interface ShippingAddressInput {
  zip: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
}
