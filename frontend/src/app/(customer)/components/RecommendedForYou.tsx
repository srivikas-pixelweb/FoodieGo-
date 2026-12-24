"use client";

import Link from "next/link";
import { Utensils } from "lucide-react";
import type { PublicFood } from "@/features/restaurant/services/manager.service";

export default function RecommendedForYou({
  foods,
  loading,
  error,
}: {
  foods: PublicFood[];
  loading: boolean;
  error: string;
}) {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900">Available food</h2>
        <p className="mt-1 text-sm text-gray-500">
          Dishes from approved restaurants, kept up to date with their menus
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <p className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500">
          Loading available food...
        </p>
      ) : foods.length === 0 ? (
        <p className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500">
          No available dishes have been posted yet. Please check back soon.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {foods.map((food) => (
            <article
              key={food.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100">
                {food.category_image_url ? (
                  <img
                    src={food.category_image_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Utensils size={32} className="text-orange-700" aria-hidden="true" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-gray-900">{food.name}</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {food.category_name ?? "Menu item"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-orange-800">
                    ₹{Number(food.price).toFixed(2)}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="flex min-w-0 items-center gap-2 text-xs text-gray-600">
                    {food.restaurant_logo_url ? (
                      <img
                        src={food.restaurant_logo_url}
                        alt=""
                        className="h-6 w-6 rounded-md object-cover"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-100 text-[10px] font-bold text-orange-800">
                        {food.restaurant_name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="truncate">{food.restaurant_name}</span>
                  </span>
                  <Link
                    href="/restaurants"
                    className="shrink-0 text-xs font-semibold text-orange-800 hover:underline"
                  >
                    Restaurant
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
