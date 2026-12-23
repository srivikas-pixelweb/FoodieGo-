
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
