"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  PublicCategory,
  PublicRestaurant,
} from "@/features/restaurant/services/manager.service";

export default function ExploreAndPopular({
  categories,
  selectedCategoryId,
  onSelectCategory,
  restaurants,
  loading,
  error,
  restaurantError,
}: {
  categories: PublicCategory[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  restaurants: PublicRestaurant[];
  loading: boolean;
  error: string;
  restaurantError: string;
}) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const visibleCategories = showAllCategories ? categories : categories.slice(0, 5);

  return (
    <div className="space-y-12">
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Explore by category</h2>
            <p className="mt-1 text-sm text-gray-500">
              Choose a category to filter available dishes
            </p>
          </div>
          {!loading && categories.length > 5 && (
            <button
              type="button"
              aria-expanded={showAllCategories}
              onClick={() => setShowAllCategories((showAll) => !showAll)}
              className="shrink-0 text-sm font-semibold text-orange-700 hover:text-orange-800"
            >
              {showAllCategories ? "Show less" : "View all"}
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {loading ? (
          <p className="text-sm text-gray-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500">
            No food categories are available yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visibleCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategoryId === category.id}
                onClick={() =>
                  onSelectCategory(
                    selectedCategoryId === category.id ? null : category.id
                  )
                }
                className={`flex h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border bg-white px-2 py-1.5 text-center transition-colors ${
                  selectedCategoryId === category.id
                    ? "border-orange-300 ring-1 ring-orange-200"
                    : "border-gray-100 hover:border-orange-200"
                }`}
              >
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt=""
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-800">
                    {category.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-full truncate text-[11px] font-bold leading-tight text-gray-900">
                  {category.name}
                </span>
                <span className="text-[9px] leading-none text-gray-500">
                  {category.food_count} {category.food_count === 1 ? "dish" : "dishes"}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Popular restaurants</h2>
            <p className="mt-1 text-sm text-gray-500">
              Restaurants approved and listed on FoodieGo
            </p>
          </div>
          <Link
            href="/restaurants"
            className="shrink-0 text-sm font-semibold text-orange-700 hover:text-orange-800"
          >
            See all →
          </Link>
        </div>
        {restaurantError && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {restaurantError}
          </p>
        )}
        {restaurants.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.slice(0, 3).map((restaurant) => (
              <article
                key={restaurant.id}
                className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4"
              >
                {restaurant.logo_url ? (
                  <img
                    src={restaurant.logo_url}
                    alt=""
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 font-bold text-orange-800">
                    {restaurant.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-gray-900">
                    {restaurant.name}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                    {restaurant.address}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
