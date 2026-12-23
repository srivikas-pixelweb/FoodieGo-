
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


export default {
    getAdminStats,
    getAllUsers
};
