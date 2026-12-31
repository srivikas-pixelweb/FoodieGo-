"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, Eye, EyeOff, Store, UserRound } from "lucide-react";
import { registerUser } from "@/services/auth.service";

type RegistrableRole = "customer" | "delivery" | "restaurant_manager";

interface RegisterFormData {
  fullName: string;
  email: string;
  phone: string;
  role: RegistrableRole;
  password: string;
  confirmPassword: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<RegisterFormData>({
    fullName: "",
    email: "",
    phone: "",
    role: "customer",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (formData.fullName.trim().length < 3) {
      setError("Name must contain at least 3 characters.");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await registerUser({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      router.push("/login");
    } catch (requestError: unknown) {
      if (
        typeof requestError === "object" &&
        requestError !== null &&
        "response" in requestError
      ) {
        const axiosError = requestError as {
          response?: {
            data?: {
              message?: string;
              errors?: Record<string, string[]>;
            };
          };
        };
        const data = axiosError.response?.data;
        const validationMessage = data?.errors
          ? Object.values(data.errors).flat()[0]
          : undefined;
        setError(
          validationMessage ||
            data?.message ||
            "Registration failed. Please try again."
        );
      } else {
        setError("Unable to connect to server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-[10px] border border-[#DCD7D2] bg-white px-3.5 text-[14px] text-[#222222] placeholder:text-[#9A938E] transition focus:border-[#A04100] focus:outline-none focus:ring-2 focus:ring-[#A04100]/15";
  const passwordStrength =
    formData.password.length === 0
      ? 0
      : formData.password.length < 8
        ? 1
        : /[A-Z]/.test(formData.password) &&
            /[0-9]/.test(formData.password)
          ? 3
          : 2;
  const roleOptions = [
    {
      value: "customer" as const,
      label: "Customer",
      description: "Order food",
      icon: UserRound,
    },
    {
      value: "delivery" as const,
      label: "Delivery",
      description: "Deliver orders",
      icon: Bike,
    },
    {
      value: "restaurant_manager" as const,
      label: "Restaurant",
      description: "Manage kitchen",
      icon: Store,
    },
  ];

  return (
    <main className="customer-dashboard-background flex-1 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[560px] rounded-[20px] border border-[#EAE6E3] bg-white px-7 py-8 shadow-[0_8px_30px_rgba(34,34,34,0.08)] sm:px-9 sm:py-9">
        <div className="mb-7 text-center">
          <h1 className="text-[28px] font-bold tracking-tight text-[#222222]">
            Create account
          </h1>
          <p className="mt-2 text-[13.5px] leading-5 text-[#5A5552]">
            Join FoodieGo to save your favorite restaurants and checkout faster.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#222222]"
              >
                Full name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Maya Lin"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-[12.5px] font-semibold text-[#222222]"
              >
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#222222]"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="maya.lin@example.com"
              className={inputClass}
            />
          </div>

          <fieldset>
            <legend className="mb-2 block text-[12.5px] font-semibold text-[#222222]">
              I want to join as
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {roleOptions.map((role) => {
                const RoleIcon = role.icon;
                const selected = formData.role === role.value;
                return (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() =>
                      setFormData((current) => ({
                        ...current,
                        role: role.value,
                      }))
                    }
                    aria-pressed={selected}
                    className={`flex min-h-[82px] flex-col items-center justify-center rounded-[12px] border px-2 py-2.5 text-center transition ${
                      selected
                        ? "border-[#A04100] bg-[#FFF5EC] text-[#A04100] ring-2 ring-[#A04100]/10"
                        : "border-[#DDD7D1] bg-white text-[#5A5552] hover:border-[#B98A6D] hover:bg-[#FFFDFC]"
                    }`}
                  >
                    <RoleIcon size={20} strokeWidth={1.8} aria-hidden="true" />
                    <span className="mt-1.5 text-[12px] font-bold text-[#222222]">
                      {role.label}
                    </span>
                    <span className="mt-0.5 hidden text-[10.5px] text-[#78716C] sm:block">
                      {role.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#222222]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5552] transition-colors hover:text-[#222222]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {formData.password.length > 0 && (
              <div className="mt-2">
                <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((level) => (
                    <span
                      key={level}
                      className={`h-1 rounded-full ${
                        passwordStrength >= level
                          ? passwordStrength === 1
                            ? "bg-red-500"
                            : passwordStrength === 2
                              ? "bg-[#D97706]"
                              : "bg-emerald-500"
                          : "bg-[#EAE6E3]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[10.5px] text-[#78716C]">
                  {passwordStrength === 1
                    ? "Weak password"
                    : passwordStrength === 2
                      ? "Good password"
                      : "Strong password"}
                </p>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-[12.5px] font-semibold text-[#222222]"
            >
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5552] transition-colors hover:text-[#222222]"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 h-11 w-full cursor-pointer rounded-[10px] bg-[#9E3E00] text-[14px] font-semibold text-white transition-colors hover:bg-[#873500] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-[13px] text-[#5A5552]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#A04100] hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
