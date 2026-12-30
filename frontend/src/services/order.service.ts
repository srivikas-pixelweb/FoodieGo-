import api from "@/lib/api";
import { CART_UPDATED_EVENT } from "@/services/cart.service";

export interface CustomerOrder {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  address_id: string;
  total_amount: string | number;
  status: string;
  created_at: string;
  has_review: boolean;
}

export interface CustomerOrderReview {
  restaurantRating: number;
  restaurantComment: string | null;
  deliveryRating: number | null;
  deliveryComment: string | null;
  createdAt: string;
}

export interface SubmitCustomerOrderReviewInput {
  restaurantRating: number;
  restaurantComment: string;
  deliveryRating: number;
  deliveryComment: string;
}

export interface PlaceOrderInput {
  restaurant_id: string;
  address_id: string;
  items: {
    food_item_id: string;
    quantity: number;
  }[];
}

export interface PlacedOrder {
  order: Omit<CustomerOrder, "restaurant_name">;
  items: {
    food_item_id: string;
    food_name: string;
    quantity: number;
    price: number;
  }[];
}

export interface CustomerOrderTracking {
  orderId: string;
  createdAt: string;
  totalAmount: string | number;
  restaurantName: string;
  restaurantStatus: string;
  overallStatus: string;
  deliveryStatus: "assigned" | "accepted" | "picked_up" | "delivered" | null;
  deliveryPartner: {
    name: string;
    phone: string | null;
  } | null;
  review: CustomerOrderReview | null;
  items: {
    name: string;
    quantity: number;
    price: string | number;
  }[];
}

const authConfig = () => {
  const token = sessionStorage.getItem("token");
  if (!token) {
    throw new Error("Please sign in to continue.");
  }

  return { headers: { Authorization: `Bearer ${token}` } };
};

export const placeCustomerOrder = async (
  data: PlaceOrderInput
): Promise<PlacedOrder> => {
  const response = await api.post<{
    success: boolean;
    data: PlacedOrder;
  }>("/v1/orders", data, authConfig());

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }

  return response.data.data;
};

export const getCustomerOrders = async (): Promise<CustomerOrder[]> => {
  const response = await api.get<{
    success: boolean;
    data: CustomerOrder[];
  }>("/v1/orders", authConfig());

  return response.data.data;
};

export const getCustomerOrderTracking = async (
  orderId: string
): Promise<CustomerOrderTracking> => {
  const response = await api.get<{
    success: boolean;
    data: CustomerOrderTracking;
  }>(`/v1/orders/${encodeURIComponent(orderId)}/tracking`, authConfig());

  return response.data.data;
};

export const cancelCustomerOrder = async (orderId: string): Promise<void> => {
  await api.patch(
    `/v1/orders/${encodeURIComponent(orderId)}/cancel`,
    {},
    authConfig()
  );
};

export const submitCustomerOrderReview = async (
  orderId: string,
  review: SubmitCustomerOrderReviewInput
): Promise<CustomerOrderReview> => {
  const response = await api.post<{
    success: boolean;
    data: CustomerOrderReview;
  }>(
    `/v1/orders/${encodeURIComponent(orderId)}/review`,
    review,
    authConfig()
  );

  return response.data.data;
};
