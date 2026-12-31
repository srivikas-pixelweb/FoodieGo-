"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ManagerLogoutButton from "@/features/restaurant/components/ManagerLogoutButton";
import {
  getManagerRestaurant,
  submitManagerRestaurant,
  type RestaurantRegistration,
} from "@/features/restaurant/services/manager.service";

const emptyDetails: RestaurantRegistration = {
  name: "",
  address: "",
  logoUrl: "",
  coverImageUrl: "",
};

export default function ManagerRestaurantRegistrationPage() {
  const router = useRouter();
  const [details, setDetails] = useState(emptyDetails);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resubmitting, setResubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    getManagerRestaurant()
      .then((restaurant) => {
        if (!active) return;
        if (restaurant?.status === "approved") {
          router.replace("/owner/dashboard");
          return;
        }
        if (restaurant?.status === "pending") {
          router.replace("/owner");
          return;
        }
        if (restaurant?.status === "rejected") {
          setResubmitting(true);
          setDetails({
            name: restaurant.name,
            address: restaurant.address,
            logoUrl: restaurant.logo_url ?? "",
            coverImageUrl: restaurant.cover_image_url ?? "",
          });
        }
      })
      .catch(() => {
        if (active) setError("Could not load your restaurant application.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const change = (field: keyof RestaurantRegistration, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitManagerRestaurant(details);
      router.replace("/owner");
    } catch (requestError: unknown) {
      if (
        typeof requestError === "object" &&
        requestError !== null &&
        "response" in requestError
      ) {
        const response = requestError.response as {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
        setError(
          response.data?.message ??
            Object.values(response.data?.errors ?? {}).flat()[0] ??
            "Could not submit restaurant details."
        );
      } else {
        setError("Could not submit restaurant details.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="customer-dashboard-background flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-600">Loading restaurant registration...</p>
      </main>
    );
  }

  return (
    <main className="customer-dashboard-background min-h-screen px-4 py-10">
      <section className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">
              FoodieGo Restaurant Manager
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Register your restaurant
            </h1>
          </div>
          <ManagerLogoutButton />
        </div>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          Submit your restaurant details for admin review. You can access the
          manager dashboard after approval.
        </p>

        <form
          onSubmit={submit}
          className="mt-7 space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <label className="block text-sm font-semibold text-gray-800">
            Restaurant name
            <input
              required
              minLength={2}
              maxLength={150}
              value={details.name}
              onChange={(event) => change("name", event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-orange-600"
              placeholder="Saffron Ember Kitchen"
            />
          </label>

          <label className="block text-sm font-semibold text-gray-800">
            Restaurant address
            <textarea
              required
              minLength={5}
              rows={3}
              value={details.address}
              onChange={(event) => change("address", event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-orange-600"
              placeholder="Street, city, postal code"
            />
          </label>

          <label className="block text-sm font-semibold text-gray-800">
            Restaurant logo image URL
            <input
              required
              type="url"
              value={details.logoUrl}
              onChange={(event) => change("logoUrl", event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-orange-600"
              placeholder="https://example.com/restaurant-logo.png"
            />
          </label>
          {details.logoUrl && (
            <img
              src={details.logoUrl}
              alt="Restaurant logo preview"
              className="h-20 w-20 rounded-xl border border-gray-100 object-cover"
            />
          )}

          <label className="block text-sm font-semibold text-gray-800">
            Restaurant cover image URL
            <input
              required
              type="url"
              value={details.coverImageUrl}
              onChange={(event) => change("coverImageUrl", event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 font-normal outline-none focus:border-orange-600"
              placeholder="https://example.com/restaurant-cover.jpg"
            />
          </label>
          {details.coverImageUrl && (
            <img
              src={details.coverImageUrl}
              alt="Restaurant cover preview"
              className="h-48 w-full rounded-xl border border-gray-100 object-cover"
            />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#a83f00] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8f3500] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Submitting..."
              : resubmitting
                ? "Update and resubmit for review"
                : "Submit restaurant for review"}
          </button>
        </form>
      </section>
    </main>
  );
}
