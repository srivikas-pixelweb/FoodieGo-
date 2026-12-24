"use client";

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
  return (
    <div className="space-y-12">
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-gray-900">Explore by category</h2>
          <p className="mt-1 text-sm text-gray-500">
            Choose a category to filter available dishes
          </p>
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
          <div className="flex gap-3 overflow-x-auto pb-2">
            <button
              type="button"
              aria-pressed={selectedCategoryId === null}
              onClick={() => onSelectCategory(null)}
              className={`min-w-32 rounded-2xl border p-4 text-left transition-colors ${
                selectedCategoryId === null
                  ? "border-orange-300 bg-orange-50"
                  : "border-gray-100 bg-white hover:border-orange-200"
              }`}
            >
              <span className="text-sm font-bold text-gray-900">All dishes</span>
              <span className="mt-1 block text-xs text-gray-500">Browse the menu</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategoryId === category.id}
                onClick={() => onSelectCategory(category.id)}
                className={`min-w-32 rounded-2xl border p-3 text-left transition-colors ${
                  selectedCategoryId === category.id
                    ? "border-orange-300 bg-orange-50"
                    : "border-gray-100 bg-white hover:border-orange-200"
                }`}
              >
                <span className="flex items-center gap-3">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-800">
                      {category.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="text-sm font-bold text-gray-900">{category.name}</span>
                </span>
                <span className="mt-2 block text-xs text-gray-500">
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
