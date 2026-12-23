import api from "@/lib/api";

interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  role: "customer" | "delivery" | "restaurant_manager";
  password: string;
  confirmPassword: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role:
      | "customer"
      | "owner"
      | "restaurant_manager"
      | "restaurant_owner"
      | "delivery"
      | "delivery_partner"
      | "admin";
  };
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export const getDashboardPath = (role: string) => {
  const redirectByRole: Record<string, string> = {
    customer: "/dashboard",
    owner: "/owner",
    restaurant_manager: "/owner",
    restaurant_owner: "/owner",
    delivery: "/delivery/dashboard",
    delivery_partner: "/delivery/dashboard",
    admin: "/admin/dashboard",
  };

  return redirectByRole[role.trim().toLowerCase()] ?? "/dashboard";
};

export const getCurrentUser = async (token: string) => {
  const response = await api.get<{ success: boolean; data: AuthenticatedUser }>(
    "/auth/me",
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data.data;
};

export const registerUser = async (data: RegisterData) => {
  const response = await api.post("/auth/register", data);

  return response.data;
};

export const loginUser = async (data: LoginData) => {
  const response = await api.post<{ success: boolean; data: LoginResponse }>(
    "/auth/login",
    data
  );

  return response.data.data;
};