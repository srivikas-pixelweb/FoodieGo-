import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userRole?: string;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authorization = req.headers.authorization;
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;
  const jwtSecret = process.env.JWT_SECRET;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (!jwtSecret) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);

    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    req.userId = payload.sub;
    if (typeof payload.role === "string") {
      req.userRole = payload.role;
    }
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required",
    });
  }

  return next();
};

export const requireRestaurantManager = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (
    req.userRole !== "restaurant_manager" &&
    req.userRole !== "restaurant_owner"
  ) {
    return res.status(403).json({
      success: false,
      message: "Restaurant manager access required",
    });
  }

  return next();
};

export const requireDeliveryPartner = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.userRole !== "delivery" && req.userRole !== "delivery_partner") {
    return res.status(403).json({
      success: false,
      message: "Delivery partner access required",
    });
  }

  return next();
};

export const requireCustomer = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.userRole !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Customer access required",
    });
  }

  return next();
};
