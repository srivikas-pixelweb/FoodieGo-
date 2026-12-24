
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

export type AdminRestaurant = {
  id: string;
  name: string;
  address: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
  logo_url: string | null;
  cover_image_url: string | null;
};

// Dashboard Stats Response
type AdminStatsResponse = {
  success: boolean;
  data: AdminStats;
};

// Users API Response
type AdminUsersResponse = {
  success: boolean;
  count: number;
  data: AdminUser[];
};

type AdminRestaurantsResponse = {
  success: boolean;
  count: number;
  data: AdminRestaurant[];
};

const getAdminAuthConfig = () => {
  const token = localStorage.getItem("token");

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
  status: AdminRestaurant["status"]
) => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  await axios.put(
    `${API_URL}/v1/admin/restaurants/${id}/status`,
    { status },
    getAdminAuthConfig()
  );
};
