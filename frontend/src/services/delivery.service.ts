import api from "@/lib/api";

export interface DeliveryDashboard {
  completedDeliveries: number;
  availabilityStatus: "online" | "offline" | "busy";
  ratingAverage: number | null;
  ratingCount: number;
  activeDelivery: {
    orderId: string;
    restaurant: string;
    restaurantAddress: string;
    customerName: string;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryPincode: string;
    items: { name: string; quantity: number }[];
    assignmentStatus: "assigned" | "accepted" | "picked_up" | "delivered";
    orderStatus: string;
  } | null;
  recentTrips: {
    orderId: string;
    restaurant: string;
    status: "delivered";
  }[];
  recentReviews: {
    id: string;
    orderId: string;
    restaurant: string;
    customer: string;
    rating: number;
    comment: string | null;
    createdAt: string;
  }[];
}

export interface DeliveryProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType: string | null;
  vehicleNumber: string | null;
  availabilityStatus: "online" | "offline" | "busy";
}

export interface AvailableDeliveryOrder {
  assignmentId: string;
  orderId: string;
  orderStatus: "accepted" | "preparing" | "ready";
  restaurantName: string;
  restaurantAddress: string;
  customerName: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPincode: string;
  items: { name: string; quantity: number }[];
  createdAt: string;
}

export const getDeliveryDashboard = async (
  token: string
): Promise<DeliveryDashboard> => {
  const response = await api.get<{
    success: boolean;
    data: DeliveryDashboard;
  }>("/v1/delivery/dashboard", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.data;
};

export const getAvailableOrders = async (
  token: string
): Promise<{
  availabilityStatus: DeliveryProfile["availabilityStatus"];
  hasActiveDelivery: boolean;
  availableOrders: AvailableDeliveryOrder[];
}> => {
  const response = await api.get<{
    success: boolean;
    data: {
      availabilityStatus: DeliveryProfile["availabilityStatus"];
      hasActiveDelivery: boolean;
      availableOrders: AvailableDeliveryOrder[];
    };
  }>("/v1/delivery/available-orders", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.data;
};

export const acceptDeliveryOrder = async (
  token: string,
  assignmentId: string
): Promise<void> => {
  await api.post(
    `/v1/delivery/available-orders/${encodeURIComponent(assignmentId)}/accept`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const updateDeliveryStatus = async (
  token: string,
  orderId: string,
  status: "picked_up" | "delivered"
): Promise<"picked_up" | "delivered"> => {
  const response = await api.patch<{
    success: boolean;
    data: { assignmentStatus: "picked_up" | "delivered" };
  }>(
    `/v1/delivery/deliveries/${encodeURIComponent(orderId)}/status`,
    { status },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data.data.assignmentStatus;
};

export const rejectDeliveryOrder = async (
  token: string,
  orderId: string
): Promise<void> => {
  await api.post(
    `/v1/delivery/available-orders/${encodeURIComponent(orderId)}/reject`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
};

export const getDeliveryProfile = async (
  token: string
): Promise<DeliveryProfile> => {
  const response = await api.get<{
    success: boolean;
    data: DeliveryProfile;
  }>("/v1/delivery/profile", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.data;
};

export const updateDeliveryProfile = async (
  token: string,
  profile: Pick<
    DeliveryProfile,
    "name" | "email" | "phone" | "vehicleType" | "vehicleNumber"
  >
): Promise<DeliveryProfile> => {
  const response = await api.put<{
    success: boolean;
    data: DeliveryProfile;
  }>("/v1/delivery/profile", profile, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.data;
};

export const updateDeliveryAvailability = async (
  token: string,
  availability: "online" | "offline"
): Promise<DeliveryProfile["availabilityStatus"]> => {
  const response = await api.patch<{
    success: boolean;
    data: { availabilityStatus: DeliveryProfile["availabilityStatus"] };
  }>(
    "/v1/delivery/profile/availability",
    { availability },
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data.data.availabilityStatus;
};
