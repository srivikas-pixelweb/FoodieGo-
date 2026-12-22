import { Request, Response } from "express";
import {
  findCurrentAddress as findCurrentAddressRecord,
  saveCurrentAddress as saveCurrentAddressRecord,
} from "./address.repository";

export const getCurrentAddress = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const address = await findCurrentAddressRecord(req.userId);

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    console.error("GET CURRENT ADDRESS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load current address",
    });
  }
};

export const saveCurrentAddress = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const address = await saveCurrentAddressRecord(req.userId, req.body);

    return res.status(200).json({
      success: true,
      message: "Current address saved successfully",
      data: address,
    });
  } catch (error) {
    console.error("SAVE CURRENT ADDRESS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not save current address",
    });
  }
};
