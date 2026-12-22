
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  findUserByEmail,
  findLoginUserByEmail,
  findUserById,
  createUser,
  updateUserProfile as updateUserProfileRecord,
} from "./auth.repository";

interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  role: "customer" | "delivery" | "restaurant_manager";
  password: string;
}

export const registerUser = async (data: RegisterData) => {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await createUser({
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    role: data.role,
    passwordHash,
  });

  return user;
};

interface LoginData {
  email: string;
  password: string;
}

export const loginUser = async (data: LoginData) => {
  const user = await findLoginUserByEmail(data.email);

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password");
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    jwtSecret,
    { expiresIn: "7d" }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

export const updateUserProfile = async (
  userId: string,
  data: { name: string; email: string; phone: string }
) => {
  const user = await updateUserProfileRecord(userId, data);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const getCurrentUser = async (userId: string) => {
  return findUserById(userId);
};
