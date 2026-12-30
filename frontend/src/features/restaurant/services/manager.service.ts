import api from "@/lib/api";

export type RestaurantReviewStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface ManagerRestaurant {
  id: string;
  name: string;
  address: string;
  status: RestaurantReviewStatus;
  logo_url: string | null;
  cover_image_url: string | null;
  created_at: string;
}

export interface RestaurantRegistration {
  name: string;
  address: string;
  logoUrl: string;
  coverImageUrl: string;
}

export interface ManagerDashboardData {
  restaurant: ManagerRestaurant;
  stats: {
    todayOrders: number;
    totalOrders: number;
    todaySales: number;
  };
  recentOrders: ManagerOrder[];
  rating: {
    average: number | null;
    count: number;
  };
  recentReviews: {
    id: string;
    customer_name: string;
    rating: number;
    comment: string | null;
    created_at: string;
  }[];
}

export interface ManagerOrder {
  id: string;
  customer_name: string;
  total_amount: string | number;
  status: string;
  items: string;
}

export interface ManagerFood {
  id: string;
  name: string;
  price: string | number;
  category_id: string | null;
  category_name: string | null;
  is_available: boolean;
}

export interface RestaurantCategory {
  id: string;
  name: string;
  image_url: string | null;
}

const authConfig = () => {
  const token = sessionStorage.getItem("token");
  if (!token) throw new Error("Please sign in to continue.");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getManagerRestaurant = async () => {
  const response = await api.get<{ data: ManagerRestaurant | null }>(
    "/restaurant-manager/restaurant",
    authConfig()
  );
  return response.data.data;
};

export const submitManagerRestaurant = async (
  details: RestaurantRegistration
) => {
  const response = await api.post<{ data: ManagerRestaurant }>(
    "/restaurant-manager/restaurant",
    details,
    authConfig()
  );
  return response.data.data;
};

export const getManagerDashboard = async () => {
  const response = await api.get<{ data: ManagerDashboardData }>(
    "/restaurant-manager/dashboard",
    authConfig()
  );
  return response.data.data;
};

export const getManagerOrders = async () => {
  const response = await api.get<{
    data: ManagerOrder[];
    restaurantStatus: RestaurantReviewStatus;
  }>("/restaurant-manager/orders", authConfig());
  return {
    orders: response.data.data,
    restaurantStatus: response.data.restaurantStatus,
  };
};

export const updateManagerOrderStatus = async (
  id: string,
  status: string
) => {
  const response = await api.patch<{ data: Pick<ManagerOrder, "id" | "status"> }>(
    `/restaurant-manager/orders/${id}/status`,
    { status },
    authConfig()
  );
  return response.data.data;
};

export const getManagerFoods = async () => {
  const response = await api.get<{ data: ManagerFood[] }>(
    "/restaurant-manager/foods",
    authConfig()
  );
  return response.data.data;
};

export const getRestaurantCategories = async () => {
  const response = await api.get<{ data: RestaurantCategory[] }>(
    "/restaurant-manager/categories",
    authConfig()
  );
  return response.data.data;
};

export const addRestaurantCategory = async (data: {
  name: string;
  imageUrl: string | null;
}) => {
  const response = await api.post<{ data: RestaurantCategory }>(
    "/restaurant-manager/categories",
    data,
    authConfig()
  );
  return response.data.data;
};

export const addManagerFood = async (data: {
  name: string;
  price: number;
  categoryId: string | null;
}) => {
  const response = await api.post<{ data: ManagerFood }>(
    "/restaurant-manager/foods",
    data,
    authConfig()
  );
  return response.data.data;
};

export const updateManagerFood = async (
  id: string,
  data: {
    name: string;
    price: number;
    categoryId: string | null;
    isAvailable: boolean;
  }
) => {
  const response = await api.put<{ data: ManagerFood }>(
    `/restaurant-manager/foods/${id}`,
    data,
    authConfig()
  );
  return response.data.data;
};

export const deleteManagerFood = async (id: string) => {
  await api.delete(`/restaurant-manager/foods/${id}`, authConfig());
};

export interface PublicRestaurant {
  id: string;
  name: string;
  address: string;
  logo_url: string | null;
  cover_image_url: string | null;
  categories: string[];
  rating: string | number | null;
  review_count: number;
}

export interface PublicCategory {
  id: string;
  name: string;
  image_url: string | null;
  food_count: number;
}

export interface PublicFood {
  id: string;
  name: string;
  price: string | number;
  category_id: string | null;
  category_name: string | null;
  category_image_url: string | null;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_logo_url: string | null;
}

export const getApprovedRestaurants = async () => {
  const response = await api.get<{ data: PublicRestaurant[] }>("/restaurants");
  return response.data.data;
};

export const getPublicCategories = async () => {
  const response = await api.get<{ data: PublicCategory[] }>(
    "/restaurants/categories"
  );
  return response.data.data;
};

export const getPublicFoods = async () => {
  const response = await api.get<{ data: PublicFood[] }>("/restaurants/foods");
  return response.data.data;
};
