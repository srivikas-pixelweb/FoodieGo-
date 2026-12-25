
import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import addressRoutes from "./modules/addresses/address.routes";
import adminRoutes from "./modules/admin/admin.routes";
import managerRoutes from "./modules/restaurant/manager.routes";
import publicRestaurantRoutes from "./modules/restaurant/public.routes";
import deliveryRoutes from "./modules/delivery/delivery.routes";
import orderRoutes from "./modules/customer/orders/order.route";

import cartRoutes from "./modules/cart/cart.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Food Delivery API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/restaurants", publicRestaurantRoutes);
app.use("/api/restaurant-manager", managerRoutes);
app.use("/api/v1/delivery", deliveryRoutes);

//adminroutes

app.use("/api/v1/admin", adminRoutes);


app.use("/api/v1/orders", orderRoutes);



export default app;
