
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

export default {
    getAdminStats,
    getAllUsers
};
