
import pool from "../../config/db";

// Dashboard Stats Type
interface AdminStatsRow {
    total_users: string;
    total_restaurants: string;
    active_restaurants: string;
    pending_restaurants: string;
    total_orders: string;
    total_revenue: string;
}

// User Row Type
export interface AdminUserRow {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    created_at: Date;
}

// Get Admin Dashboard Stats
const getAdminStats = async (): Promise<AdminStatsRow> => {
    const query = `
        SELECT
            (SELECT COUNT(*) FROM users) AS total_users,
            (SELECT COUNT(*) FROM restaurants) AS total_restaurants,
            (SELECT COUNT(*) FROM restaurants
             WHERE status = 'active') AS active_restaurants,
            (SELECT COUNT(*) FROM restaurants
             WHERE status = 'pending') AS pending_restaurants,
            (SELECT COUNT(*) FROM orders) AS total_orders,
            (SELECT COALESCE(SUM(total_amount), 0)
             FROM orders
             WHERE status = 'completed') AS total_revenue
    `;

    const result = await pool.query<AdminStatsRow>(query);

    return result.rows[0];
};

// Get All Users
const getAllUsers = async (): Promise<AdminUserRow[]> => {
    const query = `
        SELECT
            id,
            name,
            email,
            phone,
            role,
            created_at
        FROM users
        ORDER BY created_at DESC
    `;

    const result = await pool.query<AdminUserRow>(query);

    return result.rows;
};

export default {
    getAdminStats,
    getAllUsers
};
