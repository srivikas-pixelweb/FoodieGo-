
import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import addressRoutes from "./modules/addresses/address.routes";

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

export default app;
