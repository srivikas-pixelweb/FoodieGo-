const adminRepository = require("./admin.repository");

const getAdminStats = async () => {
    const stats = await adminRepository.getAdminStats();

    return {
        totalUsers: Number(stats.total_users),
        totalRestaurants: Number(stats.total_restaurants),
        activeRestaurants: Number(stats.active_restaurants),
        pendingRestaurants: Number(stats.pending_restaurants),
        totalOrders: Number(stats.total_orders),
        totalRevenue: Number(stats.total_revenue)
    };
};

module.exports = {
    getAdminStats
};