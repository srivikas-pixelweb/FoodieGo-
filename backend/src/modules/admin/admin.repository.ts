
import pool from "../../config/db";

// Dashboard Stats Type
export interface AdminStatsRow {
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

export interface RestaurantRow {
    id: string;
    name: string;
    address: string;
    status: string;
    owner_id: string;
    owner_name: string;
    owner_email: string;
    created_at: Date;
}

export interface ManagerRow {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    restaurant_id: string;
    restaurant_name: string;
    restaurant_address: string;
    restaurant_status: string;
}

export interface DeliveryPartnerRow {
    user_id: string;
    name: string;
    email: string;
    phone: string | null;
    vehicle_type: string | null;
    vehicle_number: string | null;
    availability_status: string;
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

// ===============================
// RESTAURANTS MANAGEMENT
// ===============================

const getAllRestaurants = async (): Promise<RestaurantRow[]> => {
    const query = `
        SELECT
            r.id,
            r.name,
            r.address,
            r.status,
            r.owner_id,
            u.name AS owner_name,
            u.email AS owner_email,
            r.created_at
        FROM restaurants r
        INNER JOIN users u
            ON r.owner_id = u.id
        ORDER BY r.created_at DESC
    `;

    const result = await pool.query<RestaurantRow>(query);

    return result.rows;
};

const updateRestaurantStatus = async (
    id: string,
    status: string
): Promise<RestaurantRow | null> => {
    const query = `
        UPDATE restaurants
        SET status = $1
        WHERE id = $2
        RETURNING *
    `;

    const result = await pool.query<RestaurantRow>(query, [
        status,
        id
    ]);

    return result.rows[0] || null;
};

// ===============================
// RESTAURANT MANAGERS
// ===============================

const getAllRestaurantManagers = async (): Promise<ManagerRow[]> => {
    const query = `
        SELECT
            u.id,
            u.name,
            u.email,
            u.phone,
            r.id AS restaurant_id,
            r.name AS restaurant_name,
            r.address AS restaurant_address,
            r.status AS restaurant_status
        FROM users u
        INNER JOIN restaurants r
            ON r.owner_id = u.id
        WHERE u.role = 'restaurant_manager'
        ORDER BY r.created_at DESC
    `;

    const result = await pool.query<ManagerRow>(query);

    return result.rows;
};

// ===============================
// DELIVERY PARTNERS
// ===============================

const getAllDeliveryPartners = async (): Promise<DeliveryPartnerRow[]> => {
    const query = `
        SELECT
            u.id AS user_id,
            u.name,
            u.email,
            u.phone,
            dp.vehicle_type,
            dp.vehicle_number,
            dp.availability_status
        FROM users u
        INNER JOIN delivery_partner_profiles dp
            ON dp.user_id = u.id
        WHERE u.role = 'delivery_partner'
        ORDER BY u.created_at DESC
    `;

    const result = await pool.query<DeliveryPartnerRow>(query);

    return result.rows;
};

const updateDeliveryPartnerAvailability = async (
    id: string,
    availability: string
): Promise<DeliveryPartnerRow | null> => {
    const query = `
        UPDATE delivery_partner_profiles
        SET availability_status = $1
        WHERE user_id = $2
        RETURNING *
    `;

    const result = await pool.query<DeliveryPartnerRow>(query, [
        availability,
        id
    ]);

    return result.rows[0] || null;
};

export default {
    getAdminStats,
    getAllUsers,
    getAllRestaurants,
    updateRestaurantStatus,
    getAllRestaurantManagers,
    getAllDeliveryPartners,
    updateDeliveryPartnerAvailability
};
