
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Dashboard Stats Type
export type AdminStats = {
  totalUsers: number;
  totalRestaurants: number;
  activeRestaurants: number;
  pendingRestaurants: number;
  totalOrders: number;
  totalRevenue: number;
};

export type CompletedOrdersByDay = {
  date: string;
  count: number;
};

// User Type
export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  registrationDate: string;
  status: "Active" | "Inactive";
};

export type RestaurantStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type AdminRestaurant = {
  id: string;
  name: string;
  address: string;
  status: RestaurantStatus;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
  logo_url: string | null;
  cover_image_url: string | null;
};

export type AdminRestaurantManager = {
  id: string;
  name: string;
  email: string;
  phone: string;
  restaurant: {
    id: string;
    name: string;
    address: string;
    status: RestaurantStatus;
  };
};

export type AdminDeliveryPartner = {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicleType: string | null;
  vehicleNumber: string | null;
  availability: "online" | "offline" | "busy";
};

// Dashboard Stats Response
type AdminStatsResponse = {
  success: boolean;
  data: AdminStats;
};

type CompletedOrdersByDayResponse = {
  success: boolean;
  data: CompletedOrdersByDay[];
};

// Users API Response
type AdminUsersResponse = {
  success: boolean;
  count: number;
  data: AdminUser[];
};

type AdminRestaurantManagersResponse = {
  success: boolean;
  count: number;
  data: AdminRestaurantManager[];
};

type AdminRestaurantsResponse = {
  success: boolean;
  count: number;
  data: AdminRestaurant[];
};

type AdminDeliveryPartnersResponse = {
  success: boolean;
  count: number;
  data: AdminDeliveryPartner[];
};

const getAdminAuthConfig = () => {
  const token = sessionStorage.getItem("token");

  if (!token) {
    throw new Error("Administrator sign-in is required.");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Get Dashboard Stats
export const getAdminStats = async (): Promise<AdminStats> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<AdminStatsResponse>(
    `${API_URL}/v1/admin/stats`,
    getAdminAuthConfig()
  );

  return response.data.data;
};

export const getCompletedOrdersByDay = async (): Promise<
  CompletedOrdersByDay[]
> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<CompletedOrdersByDayResponse>(
    `${API_URL}/v1/admin/orders/completed-by-day`,
    getAdminAuthConfig()
  );

  return response.data.data;
};

// Get All Users from Database
export const getAllUsers = async (): Promise<AdminUser[]> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<AdminUsersResponse>(
    `${API_URL}/v1/admin/users`,
    getAdminAuthConfig()
  );

  return response.data.data;
};

export const getAllRestaurants = async (): Promise<AdminRestaurant[]> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<AdminRestaurantsResponse>(
    `${API_URL}/v1/admin/restaurants`,
    getAdminAuthConfig()
  );
  return response.data.data;
};

export const updateRestaurantStatus = async (
  id: string,
  status: RestaurantStatus
): Promise<void> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  await axios.put(
    `${API_URL}/v1/admin/restaurants/${encodeURIComponent(id)}/status`,
    { status },
    getAdminAuthConfig()
  );
};

export const getAllRestaurantManagers = async (): Promise<
  AdminRestaurantManager[]
> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<AdminRestaurantManagersResponse>(
    `${API_URL}/v1/admin/restaurant-managers`,
    getAdminAuthConfig()
  );

  return response.data.data;
};

export const getAllDeliveryPartners = async (): Promise<
  AdminDeliveryPartner[]
> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.get<AdminDeliveryPartnersResponse>(
    `${API_URL}/v1/admin/delivery-partners`,
    getAdminAuthConfig()
  );

  return response.data.data;
};

export const updateDeliveryPartnerAvailability = async (
  id: string,
  availability: AdminDeliveryPartner["availability"]
): Promise<void> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  await axios.put(
    `${API_URL}/v1/admin/delivery-partners/${encodeURIComponent(id)}/availability`,
    { availability },
    getAdminAuthConfig()
  );
};

export const updateAdminRestaurantStatus = async (
  restaurantId: string,
  status: RestaurantStatus
): Promise<RestaurantStatus> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await axios.put<{
    success: boolean;
    data: { status: RestaurantStatus };
  }>(
    `${API_URL}/v1/admin/restaurants/${encodeURIComponent(restaurantId)}/status`,
    { status },
    getAdminAuthConfig()
  );

  return response.data.data.status;
};
