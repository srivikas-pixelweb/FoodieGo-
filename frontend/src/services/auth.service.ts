
import api from "@/lib/api";

interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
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
    role: "customer" | "owner" | "delivery" | "admin";
  };
}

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
