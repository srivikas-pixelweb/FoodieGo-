
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { loginUser } from "@/services/auth.service";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await loginUser({
        email: email.trim(),
        password,
      });

      sessionStorage.setItem("token", result.token);
      sessionStorage.setItem("user", JSON.stringify(result.user));

      const role = result.user.role.trim().toLowerCase();
      const redirectByRole: Record<string, string> = {
        customer: "/dashboard",
        owner: "/owner",
        restaurant_manager: "/owner",
        restaurant_owner: "/owner",
        delivery: "/delivery/dashboard",
        delivery_partner: "/delivery/dashboard",
        admin: "/admin/dashboard",
      };

      router.push(redirectByRole[role] ?? "/dashboard");
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err
      ) {
        const axiosError = err as {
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
          "Login failed. Please try again."
        );
      } else {
        setError("Unable to connect to server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="customer-dashboard-background flex-1 flex items-center justify-center px-4 py-8">
      {/* Login Card */}
      <div className="w-full max-w-[440px] bg-white rounded-[20px] border border-[#EAE6E3] shadow-[0_8px_30px_rgba(34,34,34,0.04)] px-7 py-9 sm:px-10 sm:py-10">
        <div className="text-center mb-7">
          <h1 className="text-[28px] font-bold tracking-tight text-[#222222]">
            Welcome back
          </h1>

          <p className="mt-2 text-[13.5px] leading-5 text-[#5A5552]">
            Sign in to order from your favorite local kitchens and track live
            deliveries.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-[12.5px] font-semibold text-[#222222] mb-1.5"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya.lin@example.com"
              className="w-full h-11 px-3.5 rounded-[10px] bg-white border border-[#DCD7D2] text-[14px] text-[#222222] placeholder:text-[#9A938E] focus:outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15 transition"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-[12.5px] font-semibold text-[#222222]"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-[12px] font-semibold text-[#A04100] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-11 pl-3.5 pr-11 rounded-[10px] bg-white border border-[#DCD7D2] text-[14px] text-[#222222] placeholder:text-[#9A938E] focus:outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15 transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5552] hover:text-[#222222] transition-colors"
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 mt-1 rounded-[10px] bg-[#9E3E00] hover:bg-[#873500] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="w-full border-t border-[#EAE6E3]" />

          <span className="px-3 text-[12px] text-[#78716C] bg-white">
            or
          </span>

          <div className="w-full border-t border-[#EAE6E3]" />
        </div>

        {/* Google OAuth */}
        <button
          type="button"
          onClick={() => {
            // Trigger Google sign-in flow here
          }}
          className="w-full h-11 rounded-[10px] bg-white border border-[#DCD7D2] hover:bg-[#F8F8F8] text-[#222222] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2.5 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.23 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.93.46 3.75 1.26 5.38l4.02-3.1z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.7 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
            />
          </svg>

          <span>Continue with Google</span>
        </button>

        {/* Sign up link */}
        <p className="mt-6 text-center text-[13px] text-[#5A5552]">
          New to FoodieGo?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#A04100] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
