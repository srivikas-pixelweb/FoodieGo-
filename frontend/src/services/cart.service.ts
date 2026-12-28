import api from "@/lib/api";
import { isAxiosError } from "axios";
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

export const addToCart = async (
  food: PublicFood,
  quantity = 1
): Promise<boolean> => {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new RangeError("Cart quantity must be a positive integer.");
  }

  const config = authConfig();
  const addItem = (replaceCart: boolean) =>
    api.post(
      "/cart/items",
      { foodId: food.id, quantity, replaceCart },
      config
    );

  try {
    await addItem(false);
  } catch (error: unknown) {
    if (
      !isAxiosError<{ code?: string }>(error) ||
      error.response?.status !== 409 ||
      error.response.data?.code !== "CART_RESTAURANT_CONFLICT"
    ) {
      throw error;
    }

    const shouldReplace = window.confirm(
      `Your cart contains items from another restaurant. Switch to ${food.restaurant_name}? Items from other restaurants will be removed, but existing items from ${food.restaurant_name} will stay.`
    );
    if (!shouldReplace) {
      return false;
    }

    await addItem(true);
  }

  notifyCartUpdated();
  return true;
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
