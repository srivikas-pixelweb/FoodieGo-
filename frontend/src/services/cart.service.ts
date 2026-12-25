import api from "@/lib/api";
import type { PublicFood } from "@/features/restaurant/services/manager.service";

export interface CartItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
  imageUrl: string | null;
}

export const CART_UPDATED_EVENT = "foodiego:cart-updated";

const authConfig = () => {
  const token = sessionStorage.getItem("token");
  if (!token) throw new Error("Please sign in to view your cart.");
  return { headers: { Authorization: `Bearer ${token}` } };
};

const notifyCartUpdated = () => {
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
};

export const getCart = async (): Promise<CartItem[]> => {
  const response = await api.get<{ success: boolean; data: CartItem[] }>(
    "/cart",
    authConfig()
  );
  return response.data.data;
};

export const addToCart = async (food: PublicFood, quantity = 1) => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError("Cart quantity must be a positive integer.");
  }

  await api.post(
    "/cart/items",
    { foodId: food.id, quantity },
    authConfig()
  );
  notifyCartUpdated();
};

export const updateCartQuantity = async (
  foodId: string,
  quantity: number
) => {
  if (!Number.isInteger(quantity)) {
    throw new RangeError("Cart quantity must be an integer.");
  }

  if (quantity <= 0) {
    await removeFromCart(foodId);
    return;
  }

  await api.patch(
    `/cart/items/${foodId}`,
    { quantity },
    authConfig()
  );
  notifyCartUpdated();
};

export const removeFromCart = async (foodId: string) => {
  await api.delete(`/cart/items/${foodId}`, authConfig());
  notifyCartUpdated();
};
