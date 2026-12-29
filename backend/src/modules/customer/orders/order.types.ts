export interface OrderItemInput {
  food_item_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  restaurant_id: string;
  address_id: string;
  items: OrderItemInput[];
}

export interface CreateOrderReviewInput {
  restaurantRating: number;
  restaurantComment?: string;
  deliveryRating: number;
  deliveryComment?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  price: string;
  is_available: boolean;
}

export interface Order {
  id: string;
  customer_id: string;
  restaurant_id: string;
  address_id: string;
  total_amount: string;
  status: string;
  created_at: Date;
}