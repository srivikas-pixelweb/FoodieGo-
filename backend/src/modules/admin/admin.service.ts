
import adminRepository from "./admin.repository";

// Get Dashboard Stats
const getAdminStats = async () => {
    const stats = await adminRepository.getAdminStats();

    return {
        totalUsers: Number(stats.total_users),
        totalRestaurants: Number(stats.total_restaurants),
        activeRestaurants: Number(stats.active_restaurants),
        pendingRestaurants: Number(stats.pending_restaurants),
        totalOrders: Number(stats.total_orders),
        totalRevenue: Number(stats.total_revenue),
    };
};

const getCompletedOrdersByDay = async () => {
    const rows = await adminRepository.getCompletedOrdersByDay();

    return rows.map((row) => ({
        date: row.date,
        count: Number(row.count),
    }));
};

// Get All Users
const getAllUsers = async () => {
    const users = await adminRepository.getAllUsers();

    return users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "N/A",
        role: user.role,
        registrationDate: user.created_at,
    }));
};

// ===============================
// RESTAURANTS
// ===============================

const getAllRestaurants = async () => {
    const restaurants = await adminRepository.getAllRestaurants();

    return restaurants.map((restaurant) => ({
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address,
        status: restaurant.status,
        ownerId: restaurant.owner_id,
        ownerName: restaurant.owner_name,
        ownerEmail: restaurant.owner_email,
        createdAt: restaurant.created_at,
        logo_url: restaurant.logo_url,
        cover_image_url: restaurant.cover_image_url,
    }));
};

const updateRestaurantStatus = async (
    id: string,
    status: "pending" | "approved" | "rejected" | "suspended"
) => {
    return await adminRepository.updateRestaurantStatus(id, status);
};

// ===============================
// RESTAURANT MANAGERS
// ===============================

const getAllRestaurantManagers = async () => {
    const managers = await adminRepository.getAllRestaurantManagers();

    return managers.map((manager) => ({
        id: manager.id,
        name: manager.name,
        email: manager.email,
        phone: manager.phone || "N/A",

        restaurant: {
            id: manager.restaurant_id,
            name: manager.restaurant_name,
            address: manager.restaurant_address,
            status: manager.restaurant_status,
        },
    }));
};

// ===============================
// DELIVERY PARTNERS
// ===============================

const getAllDeliveryPartners = async () => {
    const partners = await adminRepository.getAllDeliveryPartners();

    return partners.map((partner) => ({
        id: partner.user_id,
        name: partner.name,
        email: partner.email,
        phone: partner.phone || "N/A",
        vehicleType: partner.vehicle_type,
        vehicleNumber: partner.vehicle_number,
        availability: partner.availability_status,
    }));
};

const updateDeliveryPartnerAvailability = async (
    id: string,
    availability: "online" | "offline" | "busy"
) => {
    return await adminRepository.updateDeliveryPartnerAvailability(
        id,
        availability
    );
};


// ===============================
// EXPORT
// ===============================


export default {
    getAdminStats,
    getCompletedOrdersByDay,
    getAllUsers,
    getAllRestaurants,
    updateRestaurantStatus,
    getAllRestaurantManagers,
    getAllDeliveryPartners,
    updateDeliveryPartnerAvailability
};
