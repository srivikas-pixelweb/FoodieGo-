"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getManagerRestaurant,
  type ManagerRestaurant,
} from "@/features/restaurant/services/manager.service";
import ManagerAppShell from "@/features/restaurant/components/ManagerAppShell";

export default function ManagerRestaurantProfilePage() {
  const [restaurant, setRestaurant] = useState<ManagerRestaurant | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getManagerRestaurant()
      .then(setRestaurant)
      .catch(() => setError("Could not load restaurant profile."));
  }, []);

  return (
    <ManagerAppShell restaurant={restaurant ?? undefined}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Restaurant Profile</h1>
        <p className="mt-1 text-sm text-white/75">
          Review the restaurant details currently shown to customers.
        </p>
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {!restaurant && !error ? (
        <p className="text-sm text-gray-600">Loading restaurant profile...</p>
      ) : restaurant && (
        <section className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white">
          {restaurant.cover_image_url ? (
            <img
              src={restaurant.cover_image_url}
              alt={`${restaurant.name} cover`}
              className="h-48 w-full object-cover"
            />
          ) : (
            <div className="h-40 bg-gradient-to-r from-orange-100 to-amber-100" />
          )}
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
              {restaurant.logo_url ? (
                <img
                  src={restaurant.logo_url}
                  alt=""
                  className="h-16 w-16 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-orange-100 text-2xl font-bold text-orange-800">
                  {restaurant.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div>
                <h2 className="text-lg font-bold text-gray-900">{restaurant.name}</h2>
                <span className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                  restaurant.status === "approved"
                    ? "bg-green-100 text-green-800"
                    : restaurant.status === "rejected"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                }`}>
                  {restaurant.status}
                </span>
              </div>
            </div>
            <dl className="grid gap-5 pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-gray-500">Restaurant name</dt>
                <dd className="mt-1 text-sm text-gray-900">{restaurant.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-gray-500">Address</dt>
                <dd className="mt-1 text-sm text-gray-900">{restaurant.address}</dd>
              </div>
            </dl>
            {restaurant.status === "rejected" && (
              <Link
                href="/owner/register"
                className="mt-6 inline-flex rounded-lg bg-orange-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-900"
              >
                Update and resubmit
              </Link>
            )}
          </div>
        </section>
      )}
    </ManagerAppShell>
  );
}
