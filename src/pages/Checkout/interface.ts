import { CartLine, Product } from "../../types/product";

export interface CheckoutProps {
  cart: CartLine[];
  products: Product[];
  couponCode: string;
  onComplete: () => void;
}
