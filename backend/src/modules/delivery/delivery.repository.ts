import { PoolClient } from "pg";
import pool from "../../config/db";

export type DeliveryAvailability = "online" | "offline" | "busy";

export interface DeliveryDashboardSummaryRow {
  completed_deliveries: number;
  availability_status: DeliveryAvailability;
  average_rating: string | null;
  rating_count: string;
}

export interface RecentDeliveryReviewRow {
  id: string;
  order_id: string;
  restaurant_name: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: Date;
}

export interface RecentDeliveryTripRow {
  order_id: string;
  restaurant_name: string;
}

export interface ActiveDeliveryRow {
  order_id: string;
  restaurant_name: string;
  restaurant_address: string;
  customer_name: string;
  delivery_address: string;
  delivery_city: string;
  delivery_pincode: string;
  items: { name: string; quantity: number }[];
  assignment_status: "assigned" | "accepted" | "picked_up";
  order_status: string;
}

export interface DeliveryProfileRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle_type: string | null;
  vehicle_number: string | null;
  availability_status: DeliveryAvailability;
}

export interface DeliveryProfileUpdate {
  name: string;
  email: string;
  phone: string;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
}

export interface AvailableOrderRow {
  assignment_id: string;
  order_id: string;
  order_status: "accepted" | "preparing" | "ready";
  restaurant_name: string;
  restaurant_address: string;
  customer_name: string;
  delivery_address: string;
  delivery_city: string;
  delivery_pincode: string;
  items: { name: string; quantity: number }[];
  created_at: Date;
}

export const createDeliveryOffersForOrder = async (
  client: PoolClient,
  orderId: string,
  assignedBy: string
) => {
  await client.query(
    `DELETE FROM delivery_assignments
     WHERE order_id = $1
       AND status = 'offered'
       AND expires_at <= NOW()`,
    [orderId]
  );

  await client.query(
    `INSERT INTO delivery_assignments
       (order_id, assigned_by, delivery_partner_id, status, expires_at)
     SELECT $1, $2, dp.user_id, 'offered', NOW() + INTERVAL '30 seconds'
     FROM delivery_partner_profiles dp
     WHERE dp.availability_status = 'online'
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments active
         WHERE active.delivery_partner_id = dp.user_id
           AND active.status IN ('assigned', 'accepted', 'picked_up')
       )
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments rejected
         WHERE rejected.order_id = $1
           AND rejected.delivery_partner_id = dp.user_id
           AND rejected.status = 'rejected'
       )
       AND EXISTS (
         SELECT 1
         FROM orders
         WHERE id = $1
           AND status IN ('accepted', 'preparing', 'ready')
       )
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments current_offer
         WHERE current_offer.order_id = $1
           AND current_offer.status = 'offered'
           AND current_offer.expires_at > NOW()
       )
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments recent_rejection
         WHERE recent_rejection.order_id = $1
           AND recent_rejection.status = 'rejected'
           AND recent_rejection.expires_at > NOW()
       )
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments active_order
         WHERE active_order.order_id = $1
           AND active_order.status IN ('assigned', 'accepted', 'picked_up')
       )
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments completed_delivery
         WHERE completed_delivery.order_id = $1
           AND completed_delivery.status = 'delivered'
       )`,
    [orderId, assignedBy]
  );
};

export const processDeliveryOfferCycle = async () => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eligibleOrders = await client.query<{
      id: string;
      assigned_by: string;
    }>(
      `SELECT o.id, assignment_manager.assigned_by
       FROM orders o
       INNER JOIN LATERAL (
         SELECT osh.changed_by AS assigned_by
         FROM order_status_history osh
         WHERE osh.order_id = o.id
           AND osh.status IN ('accepted', 'ready')
           AND osh.changed_by IS NOT NULL
         ORDER BY osh.created_at DESC
         LIMIT 1
       ) assignment_manager ON TRUE
       WHERE o.status IN ('accepted', 'preparing', 'ready')
         AND NOT EXISTS (
           SELECT 1
           FROM delivery_assignments active_order
           WHERE active_order.order_id = o.id
             AND active_order.status IN ('assigned', 'accepted', 'picked_up')
         )
         AND NOT EXISTS (
           SELECT 1
           FROM delivery_assignments completed_delivery
           WHERE completed_delivery.order_id = o.id
             AND completed_delivery.status = 'delivered'
         )
         AND NOT EXISTS (
           SELECT 1
           FROM delivery_assignments current_offer
           WHERE current_offer.order_id = o.id
             AND current_offer.status = 'offered'
             AND current_offer.expires_at > NOW()
         )
         AND NOT EXISTS (
           SELECT 1
           FROM delivery_assignments recent_rejection
           WHERE recent_rejection.order_id = o.id
             AND recent_rejection.status = 'rejected'
             AND recent_rejection.expires_at > NOW()
         )
       ORDER BY o.created_at ASC, o.id
       LIMIT 50
       FOR UPDATE OF o SKIP LOCKED`
    );

    for (const order of eligibleOrders.rows) {
      await createDeliveryOffersForOrder(
        client,
        order.id,
        order.assigned_by
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const findDashboardSummary = async (
  deliveryPartnerId: string
): Promise<DeliveryDashboardSummaryRow | null> => {
  const result = await pool.query<DeliveryDashboardSummaryRow>(
    `SELECT
       (COUNT(DISTINCT da.order_id)
         FILTER (WHERE da.status = 'delivered'))::int AS completed_deliveries,
       COALESCE(dp.availability_status, 'offline') AS availability_status,
       (
         SELECT ROUND(AVG(review.delivery_rating)::numeric, 1)
         FROM reviews review
         WHERE review.delivery_partner_id = dp.user_id
           AND review.delivery_rating IS NOT NULL
       ) AS average_rating,
       (
         SELECT COUNT(*)
         FROM reviews review
         WHERE review.delivery_partner_id = dp.user_id
           AND review.delivery_rating IS NOT NULL
       ) AS rating_count
     FROM delivery_partner_profiles dp
     LEFT JOIN delivery_assignments da
       ON da.delivery_partner_id = dp.user_id
     WHERE dp.user_id = $1
     GROUP BY dp.user_id, dp.availability_status`,
    [deliveryPartnerId]
  );

  return result.rows[0] ?? null;
};

export const findRecentDeliveryReviews = async (
  deliveryPartnerId: string
): Promise<RecentDeliveryReviewRow[]> => {
  const result = await pool.query<RecentDeliveryReviewRow>(
    `SELECT review.id,
            review.order_id::text AS order_id,
            restaurant.name AS restaurant_name,
            customer.name AS customer_name,
            review.delivery_rating AS rating,
            review.delivery_comment AS comment,
            review.created_at
     FROM reviews review
     INNER JOIN restaurants restaurant
       ON restaurant.id = review.restaurant_id
     INNER JOIN users customer
       ON customer.id = review.customer_id
     WHERE review.delivery_partner_id = $1
       AND review.delivery_rating IS NOT NULL
     ORDER BY review.created_at DESC, review.id DESC
     LIMIT 5`,
    [deliveryPartnerId]
  );

  return result.rows;
};

export const findRecentCompletedTrips = async (
  deliveryPartnerId: string
): Promise<RecentDeliveryTripRow[]> => {
  const result = await pool.query<RecentDeliveryTripRow>(
    `SELECT
       trips.order_id,
       trips.restaurant_name
     FROM (
       SELECT DISTINCT ON (o.id)
         o.id::text AS order_id,
         r.name AS restaurant_name,
         COALESCE(
           (
             SELECT MAX(osh.created_at)
             FROM order_status_history osh
             WHERE osh.order_id = o.id
               AND osh.status = 'delivered'
           ),
           da.assigned_at
         ) AS completed_at
       FROM delivery_assignments da
       INNER JOIN orders o ON o.id = da.order_id
       INNER JOIN restaurants r ON r.id = o.restaurant_id
       WHERE da.delivery_partner_id = $1
         AND da.status = 'delivered'
       ORDER BY o.id, da.assigned_at DESC, da.id DESC
     ) trips
     ORDER BY trips.completed_at DESC, trips.order_id DESC
     LIMIT 5`,
    [deliveryPartnerId]
  );

  return result.rows;
};

export const findActiveDelivery = async (
  deliveryPartnerId: string
): Promise<ActiveDeliveryRow | null> => {
  const result = await pool.query<ActiveDeliveryRow>(
    `SELECT
       o.id::text AS order_id,
       r.name AS restaurant_name,
       r.address AS restaurant_address,
       customer.name AS customer_name,
       COALESCE(o.delivery_address_line, address.address_line) AS delivery_address,
       COALESCE(o.delivery_city, address.city) AS delivery_city,
       COALESCE(o.delivery_pincode, address.pincode) AS delivery_pincode,
       COALESCE(order_items.items, '[]'::json) AS items,
       da.status AS assignment_status,
       o.status AS order_status
     FROM delivery_assignments da
     INNER JOIN orders o ON o.id = da.order_id
     INNER JOIN restaurants r ON r.id = o.restaurant_id
     INNER JOIN users customer ON customer.id = o.customer_id
     INNER JOIN addresses address ON address.id = o.address_id
     LEFT JOIN LATERAL (
       SELECT json_agg(
         json_build_object('name', oi.food_name, 'quantity', oi.quantity)
         ORDER BY oi.id
       ) AS items
       FROM order_items oi
       WHERE oi.order_id = o.id
     ) order_items ON TRUE
     WHERE da.delivery_partner_id = $1
       AND da.status IN ('assigned', 'accepted', 'picked_up')
     ORDER BY da.assigned_at DESC, da.id DESC
     LIMIT 1`,
    [deliveryPartnerId]
  );

  return result.rows[0] ?? null;
};

export const findDeliveryProfile = async (
  deliveryPartnerId: string
): Promise<DeliveryProfileRow | null> => {
  await pool.query(
    `INSERT INTO delivery_partner_profiles (user_id)
     SELECT id
     FROM users
     WHERE id = $1
       AND role IN ('delivery', 'delivery_partner')
     ON CONFLICT (user_id) DO NOTHING`,
    [deliveryPartnerId]
  );

  const result = await pool.query<DeliveryProfileRow>(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.phone,
       dp.vehicle_type,
       dp.vehicle_number,
       COALESCE(dp.availability_status, 'offline') AS availability_status
     FROM users u
     INNER JOIN delivery_partner_profiles dp ON dp.user_id = u.id
     WHERE u.id = $1
       AND u.role IN ('delivery', 'delivery_partner')`,
    [deliveryPartnerId]
  );

  return result.rows[0] ?? null;
};

export const updateDeliveryProfile = async (
  deliveryPartnerId: string,
  profile: DeliveryProfileUpdate
): Promise<DeliveryProfileRow | null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const existing = await client.query<{
      id: string;
      vehicle_type: string | null;
      vehicle_number: string | null;
    }>(
      `SELECT u.id,
              dp.vehicle_type,
              dp.vehicle_number
       FROM users u
       INNER JOIN delivery_partner_profiles dp ON dp.user_id = u.id
       WHERE u.id = $1
       FOR UPDATE OF u, dp`,
      [deliveryPartnerId]
    );

    if (!existing.rows[0]) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      `UPDATE users
       SET name = $1, email = $2, phone = $3
       WHERE id = $4`,
      [profile.name, profile.email, profile.phone, deliveryPartnerId]
    );
    await client.query(
      `UPDATE delivery_partner_profiles
       SET vehicle_type = $1, vehicle_number = $2
       WHERE user_id = $3`,
      [
        profile.vehicleType === undefined
          ? existing.rows[0].vehicle_type
          : profile.vehicleType,
        profile.vehicleNumber === undefined
          ? existing.rows[0].vehicle_number
          : profile.vehicleNumber,
        deliveryPartnerId,
      ]
    );

    const result = await client.query<DeliveryProfileRow>(
      `SELECT
         u.id,
         u.name,
         u.email,
         u.phone,
         dp.vehicle_type,
         dp.vehicle_number,
         COALESCE(dp.availability_status, 'offline') AS availability_status
       FROM users u
       INNER JOIN delivery_partner_profiles dp ON dp.user_id = u.id
       WHERE u.id = $1`,
      [deliveryPartnerId]
    );

    await client.query("COMMIT");
    return result.rows[0] ?? null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateDeliveryAvailability = async (
  deliveryPartnerId: string,
  availability: "online" | "offline"
): Promise<DeliveryAvailability | null> => {
  const result = await pool.query<{ availability_status: DeliveryAvailability }>(
    `UPDATE delivery_partner_profiles
     SET availability_status = $1
     WHERE user_id = $2
     RETURNING availability_status`,
    [availability, deliveryPartnerId]
  );

  return result.rows[0]?.availability_status ?? null;
};

export const findAvailableOrders = async (
  deliveryPartnerId: string
): Promise<AvailableOrderRow[]> => {
  const result = await pool.query<AvailableOrderRow>(
    `SELECT
       offer.id::text AS assignment_id,
       o.id::text AS order_id,
       o.status AS order_status,
       r.name AS restaurant_name,
       r.address AS restaurant_address,
       customer.name AS customer_name,
       COALESCE(o.delivery_address_line, address.address_line) AS delivery_address,
       COALESCE(o.delivery_city, address.city) AS delivery_city,
       COALESCE(o.delivery_pincode, address.pincode) AS delivery_pincode,
       COALESCE(order_items.items, '[]'::json) AS items,
       o.created_at
     FROM orders o
     INNER JOIN delivery_assignments offer
       ON offer.order_id = o.id
      AND offer.delivery_partner_id = $1
      AND offer.status = 'offered'
      AND offer.expires_at > NOW()
     INNER JOIN restaurants r ON r.id = o.restaurant_id
     INNER JOIN users customer ON customer.id = o.customer_id
     INNER JOIN addresses address ON address.id = o.address_id
     LEFT JOIN LATERAL (
       SELECT json_agg(
         json_build_object('name', oi.food_name, 'quantity', oi.quantity)
         ORDER BY oi.id
       ) AS items
       FROM order_items oi
       WHERE oi.order_id = o.id
     ) order_items ON TRUE
     WHERE o.status IN ('accepted', 'preparing', 'ready')
       AND NOT EXISTS (
         SELECT 1
         FROM delivery_assignments completed_delivery
         WHERE completed_delivery.order_id = o.id
           AND completed_delivery.status = 'delivered'
       )
     ORDER BY o.created_at ASC, o.id
     LIMIT 50`,
    [deliveryPartnerId]
  );

  return result.rows;
};

export type AcceptDeliveryResult =
  | { kind: "accepted"; assignmentId: string }
  | { kind: "profile-not-found" | "offline" | "active-delivery" | "unavailable" };

export type RejectDeliveryResult =
  | { kind: "rejected" }
  | { kind: "profile-not-found" | "unavailable" };

export type UpdateDeliveryStatusResult =
  | { kind: "updated"; status: "picked_up" | "delivered" }
  | {
      kind:
        | "profile-not-found"
        | "unavailable"
        | "invalid-transition"
        | "restaurant-not-ready";
    };

export const updateDeliveryStatus = async (
  deliveryPartnerId: string,
  orderId: string,
  status: "picked_up" | "delivered"
): Promise<UpdateDeliveryStatusResult> => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const profile = await client.query(
      `SELECT user_id
       FROM delivery_partner_profiles
       WHERE user_id = $1
       FOR UPDATE`,
      [deliveryPartnerId]
    );

    if (!profile.rows[0]) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "profile-not-found" };
    }

    const assignment = await client.query<{
      id: string;
      status: string;
      order_status: string;
    }>(
      `SELECT da.id, da.status, o.status AS order_status
       FROM delivery_assignments da
       INNER JOIN orders o ON o.id = da.order_id
       WHERE da.order_id = $1
         AND da.delivery_partner_id = $2
         AND da.status IN ('accepted', 'picked_up')
       FOR UPDATE OF da, o`,
      [orderId, deliveryPartnerId]
    );
    const current = assignment.rows[0];

    if (!current) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "unavailable" };
    }

    const expectedCurrentStatus =
      status === "picked_up" ? "accepted" : "picked_up";
    if (current.status !== expectedCurrentStatus) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "invalid-transition" };
    }

    if (status === "picked_up" && current.order_status !== "ready") {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "restaurant-not-ready" };
    }

    const updated = await client.query<{ status: "picked_up" | "delivered" }>(
      `UPDATE delivery_assignments
       SET status = $1
       WHERE id = $2
       RETURNING status`,
      [status, current.id]
    );

    const orderStatus =
      status === "picked_up" ? "out_for_delivery" : "delivered";
    await client.query(`UPDATE orders SET status = $1 WHERE id = $2`, [
      orderStatus,
      orderId,
    ]);
    await client.query(
      `INSERT INTO order_status_history (order_id, status, changed_by)
       VALUES ($1, $2, $3)`,
      [orderId, orderStatus, deliveryPartnerId]
    );

    await client.query("COMMIT");
    transactionStarted = false;
    return { kind: "updated", status: updated.rows[0].status };
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const acceptAvailableOrder = async (
  deliveryPartnerId: string,
  assignmentId: string
): Promise<AcceptDeliveryResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const profileResult = await client.query<{
      availability_status: DeliveryAvailability;
    }>(
      `SELECT availability_status
       FROM delivery_partner_profiles
       WHERE user_id = $1
       FOR UPDATE`,
      [deliveryPartnerId]
    );

    if (!profileResult.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "profile-not-found" };
    }

    if (profileResult.rows[0].availability_status !== "online") {
      await client.query("ROLLBACK");
      return { kind: "offline" };
    }

    const activeDelivery = await client.query(
      `SELECT id
       FROM delivery_assignments
       WHERE delivery_partner_id = $1
         AND status IN ('assigned', 'accepted', 'picked_up')
       LIMIT 1
       FOR UPDATE`,
      [deliveryPartnerId]
    );

    if (activeDelivery.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "active-delivery" };
    }

    const offeredOrder = await client.query<{ order_id: string }>(
      `SELECT order_id
       FROM delivery_assignments
       WHERE id = $1
         AND delivery_partner_id = $2
         AND status = 'offered'
         AND expires_at > NOW()`,
      [assignmentId, deliveryPartnerId]
    );

    if (!offeredOrder.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    const orderId = offeredOrder.rows[0].order_id;
    const orderResult = await client.query(
      `SELECT id
       FROM orders
       WHERE id = $1
         AND status IN ('accepted', 'preparing', 'ready')
       FOR UPDATE`,
      [orderId]
    );

    if (!orderResult.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    const assignedOrder = await client.query(
      `SELECT id
       FROM delivery_assignments
       WHERE order_id = $1
         AND delivery_partner_id IS NOT NULL
         AND status IN ('assigned', 'accepted', 'picked_up', 'delivered')
       LIMIT 1
       FOR UPDATE`,
      [orderId]
    );

    if (assignedOrder.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    const offer = await client.query<{ id: string }>(
      `SELECT id
       FROM delivery_assignments
       WHERE id = $1
         AND delivery_partner_id = $2
         AND status = 'offered'
         AND expires_at > NOW()
       FOR UPDATE`,
      [assignmentId, deliveryPartnerId]
    );

    if (!offer.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    const assignmentResult = await client.query<{ id: string }>(
      `UPDATE delivery_assignments
       SET status = 'accepted'
       WHERE id = $1
         AND delivery_partner_id = $2
         AND status = 'offered'
       RETURNING id`,
      [assignmentId, deliveryPartnerId]
    );

    if (!assignmentResult.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }
    const acceptedAssignmentId = assignmentResult.rows[0].id;

    await client.query(
      `DELETE FROM delivery_assignments
       WHERE order_id = $1
         AND status = 'offered'
         AND id <> $2`,
      [orderId, acceptedAssignmentId]
    );

    await client.query("COMMIT");
    return { kind: "accepted", assignmentId: acceptedAssignmentId };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const rejectAvailableOrder = async (
  deliveryPartnerId: string,
  orderId: string
): Promise<RejectDeliveryResult> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const profile = await client.query(
      `SELECT user_id
       FROM delivery_partner_profiles
       WHERE user_id = $1
       FOR UPDATE`,
      [deliveryPartnerId]
    );

    if (!profile.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "profile-not-found" };
    }

    const order = await client.query(
      `SELECT id
       FROM orders
       WHERE id = $1
         AND status IN ('accepted', 'preparing', 'ready')
       FOR UPDATE`,
      [orderId]
    );

    if (!order.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    const offer = await client.query<{ id: string }>(
      `SELECT id
       FROM delivery_assignments
       WHERE order_id = $1
         AND delivery_partner_id = $2
         AND status = 'offered'
         AND expires_at > NOW()
       FOR UPDATE`,
      [orderId, deliveryPartnerId]
    );

    if (!offer.rows[0]) {
      await client.query("ROLLBACK");
      return { kind: "unavailable" };
    }

    await client.query(
      `UPDATE delivery_assignments
       SET status = 'rejected'
       WHERE id = $1`,
      [offer.rows[0].id]
    );

    await client.query("COMMIT");
    return { kind: "rejected" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
