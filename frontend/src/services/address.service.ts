import api from "@/lib/api";

export interface CustomerAddress {
  id: string;
  addressLine: string;
  city: string;
  pincode: string;
  latitude: number | string | null;
  longitude: number | string | null;
}

export const getCurrentCustomerAddress = async (): Promise<CustomerAddress | null> => {
  const token = sessionStorage.getItem("token");
  if (!token) {
    throw new Error("Please sign in to continue.");
  }

  const response = await api.get<{
    success: boolean;
    data: CustomerAddress | null;
  }>("/addresses/current", {
    headers: { Authorization: `Bearer ${token}` },
  });

  return response.data.data;
};
