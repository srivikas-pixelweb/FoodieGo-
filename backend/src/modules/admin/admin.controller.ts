
import { Request, Response } from "express";
import adminService from "./admin.service";

const getAdminStats = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const stats = await adminService.getAdminStats();

        res.status(200).json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch admin statistics"
        });
    }
}

const getCompletedOrdersByDay = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const data = await adminService.getCompletedOrdersByDay();

        res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error("Admin Completed Orders Chart Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch completed orders chart data"
        });
    }
};

    const getAllUsers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const users = await adminService.getAllUsers();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users"
    });
  }
};

// ===============================
// RESTAURANTS
// ===============================

const getAllRestaurants = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const restaurants = await adminService.getAllRestaurants();

        res.status(200).json({
            success: true,
            count: restaurants.length,
            data: restaurants
        });
    } catch (error) {
        console.error("Get Restaurants Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch restaurants"
        });
    }
};

const updateRestaurantStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;
        const { status } = req.body;

        if (typeof id !== "string" || !id.trim()) {
            res.status(400).json({
                success: false,
                message: "Invalid restaurant ID"
            });
            return;
        }

        const allowedStatuses = [
            "pending",
            "approved",
            "rejected",
            "suspended"
        ];

        if (!allowedStatuses.includes(status)) {
            res.status(400).json({
                success: false,
                message: "Invalid restaurant status"
            });
            return;
        }

        const restaurant = await adminService.updateRestaurantStatus(
            id,
            status
        );

        if (!restaurant) {
            res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Restaurant status updated successfully",
            data: restaurant
        });
    } catch (error) {
        console.error("Update Restaurant Status Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update restaurant status"
        });
    }
};

// ===============================
// RESTAURANT MANAGERS
// ===============================

const getAllRestaurantManagers = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const managers =
            await adminService.getAllRestaurantManagers();

        res.status(200).json({
            success: true,
            count: managers.length,
            data: managers
        });
    } catch (error) {
        console.error("Get Restaurant Managers Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch restaurant managers"
        });
    }
};

// ===============================
// DELIVERY PARTNERS
// ===============================

const getAllDeliveryPartners = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const partners =
            await adminService.getAllDeliveryPartners();

        res.status(200).json({
            success: true,
            count: partners.length,
            data: partners
        });
    } catch (error) {
        console.error("Get Delivery Partners Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch delivery partners"
        });
    }
};

const updateDeliveryPartnerAvailability = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            res.status(400).json({
                success: false,
                message: "Invalid delivery partner id"
            });
            return;
        }

        const { availability } = req.body;

        const allowedStatuses = [
            "online",
            "offline",
            "busy"
        ];

        if (!allowedStatuses.includes(availability)) {
            res.status(400).json({
                success: false,
                message: "Invalid availability status"
            });
            return;
        }

        const partner =
            await adminService.updateDeliveryPartnerAvailability(
                id,
                availability
            );

        if (!partner) {
            res.status(404).json({
                success: false,
                message: "Delivery partner not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Delivery partner availability updated successfully",
            data: partner
        });
    } catch (error) {
        console.error("Update Delivery Partner Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update delivery partner availability"
        });
    }
};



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


