import { Request, Response } from "express";
import pool from "../../config/db";

export const listApprovedRestaurants = async (
  _req: Request,
  res: Response
) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.name, r.address, documents.logo_url, documents.cover_image_url
       FROM restaurants r
       LEFT JOIN LATERAL (
         SELECT
           MAX(document_url) FILTER (WHERE document_type = 'logo') AS logo_url,
           MAX(document_url) FILTER (WHERE document_type = 'cover') AS cover_image_url
         FROM restaurant_documents
         WHERE restaurant_id = r.id
       ) documents ON TRUE
       WHERE r.status = 'approved'
       ORDER BY r.created_at DESC`
    );
    return res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    console.error("LIST APPROVED RESTAURANTS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load restaurants",
    });
  }
};

export const listPublicCategories = async (
  _req: Request,
  res: Response
) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.name, c.image_url,
              COUNT(f.id)::integer AS food_count
       FROM categories c
       LEFT JOIN food_items f
         ON f.category_id = c.id
        AND f.is_available = TRUE
        AND EXISTS (
          SELECT 1
          FROM restaurants r
          WHERE r.id = f.restaurant_id AND r.status = 'approved'
        )
       GROUP BY c.id
       ORDER BY c.name`
    );
    return res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    console.error("LIST PUBLIC CATEGORIES ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load food categories",
    });
  }
};

export const listPublicFoods = async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT f.id, f.name, f.price, f.category_id,
              c.name AS category_name, c.image_url AS category_image_url,
              r.id AS restaurant_id, r.name AS restaurant_name,
              documents.logo_url AS restaurant_logo_url
       FROM food_items f
       JOIN restaurants r ON r.id = f.restaurant_id
       LEFT JOIN categories c ON c.id = f.category_id
       LEFT JOIN LATERAL (
         SELECT MAX(document_url) FILTER (WHERE document_type = 'logo') AS logo_url
         FROM restaurant_documents
         WHERE restaurant_id = r.id
       ) documents ON TRUE
       WHERE r.status = 'approved' AND f.is_available = TRUE
       ORDER BY f.name, r.name`
    );
    return res.status(200).json({ success: true, data: result.rows });
  } catch (error) {
    console.error("LIST PUBLIC FOODS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load available food items",
    });
  }
};
