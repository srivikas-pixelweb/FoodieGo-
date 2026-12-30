import {
  acceptAvailableOrder as acceptAvailableOrderRecord,
  findActiveDelivery,
  findAvailableOrders as findAvailableOrdersRecord,
  findDashboardSummary,
  findDeliveryProfile as findDeliveryProfileRecord,
  findRecentDeliveryReviews,
  findRecentCompletedTrips,
  processDeliveryOfferCycle,
  rejectAvailableOrder as rejectAvailableOrderRecord,
  updateDeliveryAvailability as updateDeliveryAvailabilityRecord,
  updateDeliveryProfile as updateDeliveryProfileRecord,
  updateDeliveryStatus as updateDeliveryStatusRecord,
  type DeliveryProfileUpdate,
} from "./delivery.repository";

export class DeliveryServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeliveryServiceError";
  }
}

const getDashboard = async (deliveryPartnerId: string) => {
  const summary = await findDashboardSummary(deliveryPartnerId);

  if (!summary) {
    return null;
  }

  const [trips, activeDelivery, reviews] = await Promise.all([
    findRecentCompletedTrips(deliveryPartnerId),
    findActiveDelivery(deliveryPartnerId),
    findRecentDeliveryReviews(deliveryPartnerId),
  ]);

  return {
    completedDeliveries: summary.completed_deliveries,
    availabilityStatus: summary.availability_status,
    ratingAverage:
      summary.average_rating === null ? null : Number(summary.average_rating),
    ratingCount: Number(summary.rating_count),
    activeDelivery: activeDelivery
      ? {
          orderId: activeDelivery.order_id,
          restaurant: activeDelivery.restaurant_name,
          restaurantAddress: activeDelivery.restaurant_address,
          customerName: activeDelivery.customer_name,
          deliveryAddress: activeDelivery.delivery_address,
          deliveryCity: activeDelivery.delivery_city,
          deliveryPincode: activeDelivery.delivery_pincode,
          items: activeDelivery.items,
          assignmentStatus: activeDelivery.assignment_status,
          orderStatus: activeDelivery.order_status,
        }
      : null,
    recentTrips: trips.map((trip) => ({
      orderId: trip.order_id,
      restaurant: trip.restaurant_name,
      status: "delivered" as const,
    })),
    recentReviews: reviews.map((review) => ({
      id: review.id,
      orderId: review.order_id,
      restaurant: review.restaurant_name,
      customer: review.customer_name,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.created_at,
    })),
  };
};

const getAvailableOrders = async (deliveryPartnerId: string) => {
  const profile = await findDeliveryProfileRecord(deliveryPartnerId);

  if (!profile) {
    return null;
  }

  const [activeDelivery, availableOrders] = await Promise.all([
    findActiveDelivery(deliveryPartnerId),
    profile.availability_status === "online"
      ? findAvailableOrdersRecord(deliveryPartnerId)
      : Promise.resolve([]),
  ]);

  return {
    availabilityStatus: profile.availability_status,
    hasActiveDelivery: activeDelivery !== null,
    availableOrders: availableOrders.map((order) => ({
      orderId: order.order_id,
      assignmentId: order.assignment_id,
      orderStatus: order.order_status,
      restaurantName: order.restaurant_name,
      restaurantAddress: order.restaurant_address,
      customerName: order.customer_name,
      deliveryAddress: order.delivery_address,
      deliveryCity: order.delivery_city,
      deliveryPincode: order.delivery_pincode,
      items: order.items,
      createdAt: order.created_at,
    })),
  };
};

const getProfile = async (deliveryPartnerId: string) => {
  const profile = await findDeliveryProfileRecord(deliveryPartnerId);

  if (!profile) {
    return null;
  }

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    vehicleType: profile.vehicle_type,
    vehicleNumber: profile.vehicle_number,
    availabilityStatus: profile.availability_status,
  };
};

const updateProfile = async (
  deliveryPartnerId: string,
  profile: DeliveryProfileUpdate
) => {
  const updatedProfile = await updateDeliveryProfileRecord(
    deliveryPartnerId,
    profile
  );

  if (!updatedProfile) {
    return null;
  }

  return {
    id: updatedProfile.id,
    name: updatedProfile.name,
    email: updatedProfile.email,
    phone: updatedProfile.phone,
    vehicleType: updatedProfile.vehicle_type,
    vehicleNumber: updatedProfile.vehicle_number,
    availabilityStatus: updatedProfile.availability_status,
  };
};

const updateAvailability = async (
  deliveryPartnerId: string,
  availability: "online" | "offline"
) => {
  return updateDeliveryAvailabilityRecord(deliveryPartnerId, availability);
};

const acceptOrder = async (
  deliveryPartnerId: string,
  assignmentId: string
) => {
  const result = await acceptAvailableOrderRecord(
    deliveryPartnerId,
    assignmentId
  );

  switch (result.kind) {
    case "accepted":
      return result;
    case "profile-not-found":
      return null;
    case "offline":
      throw new DeliveryServiceError("Go online before accepting an order");
    case "active-delivery":
      throw new DeliveryServiceError(
        "Complete your current delivery before accepting another order"
      );
    case "unavailable":
      throw new DeliveryServiceError("This order is no longer available");
  }
};

const rejectOrder = async (deliveryPartnerId: string, orderId: string) => {
  const result = await rejectAvailableOrderRecord(deliveryPartnerId, orderId);

  switch (result.kind) {
    case "rejected":
      return result;
    case "profile-not-found":
      return null;
    case "unavailable":
      throw new DeliveryServiceError("This order offer is no longer available");
  }
};

const updateDeliveryStatus = async (
  deliveryPartnerId: string,
  orderId: string,
  status: "picked_up" | "delivered"
) => {
  const result = await updateDeliveryStatusRecord(
    deliveryPartnerId,
    orderId,
    status
  );

  switch (result.kind) {
    case "updated":
      return result;
    case "profile-not-found":
      return null;
    case "unavailable":
      throw new DeliveryServiceError("Active delivery not found");
    case "invalid-transition":
      throw new DeliveryServiceError(
        status === "picked_up"
          ? "Accept the delivery before marking it picked up"
          : "Mark the order picked up before marking it delivered"
      );
    case "restaurant-not-ready":
      throw new DeliveryServiceError(
        "Wait until the restaurant marks the order ready for pickup"
      );
  }
};

let deliveryOfferWorkerStarted = false;

export const startDeliveryOfferWorker = () => {
  if (deliveryOfferWorkerStarted) {
    return;
  }

  deliveryOfferWorkerStarted = true;

  const runCycle = async () => {
    try {
      await processDeliveryOfferCycle();
    } catch (error) {
      console.error("DELIVERY OFFER CYCLE ERROR:", error);
    }
  };

  void runCycle();
  const timer = setInterval(() => {
    void runCycle();
  }, 5000);
  timer.unref();
};

export default {
  getDashboard,
  getAvailableOrders,
  getProfile,
  updateProfile,
  updateAvailability,
  acceptOrder,
  rejectOrder,
  updateDeliveryStatus,
};
