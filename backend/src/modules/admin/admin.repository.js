const pool = require("../../config/db");

const getAdminStats = async () => {
    const query = `
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,

            (SELECT COUNT(*) FROM restaurants)
            AS total_restaurants,

            (SELECT COUNT(*) FROM restaurants
             WHERE status = 'active')
            AS active_restaurants,

            (SELECT COUNT(*) FROM restaurants
             WHERE status = 'pending')
            AS pending_restaurants,

            (SELECT COUNT(*) FROM orders)
            AS total_orders,

            (SELECT COALESCE(SUM(total_amount), 0)
             FROM orders
             WHERE status = 'completed')
            AS total_revenue
    `;

    const result = await pool.query(query);

    return result.rows[0];
};

module.exports = {
    getAdminStats
};