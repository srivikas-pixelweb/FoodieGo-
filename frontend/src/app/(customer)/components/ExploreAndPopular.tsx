"use client";

import { useState, useTransition } from "react";
import { ArrowRight, LoaderCircle, Star, Store, Utensils } from "lucide-react";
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
  restaurantsLoading,
  error,
  restaurantError,
}: {
  categories: PublicCategory[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  restaurants: PublicRestaurant[];
  loading: boolean;
  restaurantsLoading: boolean;
  error: string;
  restaurantError: string;
}) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [isShowingAllCategories, startShowingAllCategories] = useTransition();
  const visibleCategories = showAllCategories ? categories : categories.slice(0, 5);

  return (
    <div className="dashboard-stagger-sections space-y-6">
      <section className="rounded-3xl border border-white/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-700">
              Find your favorite
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
              Explore by category
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Pick a craving to find something delicious
            </p>
          </div>
          {!loading && categories.length > 5 && (
            <button
              type="button"
              aria-expanded={showAllCategories}
              disabled={isShowingAllCategories}
              onClick={() =>
                startShowingAllCategories(() =>
                  setShowAllCategories((showAll) => !showAll)
                )
              }
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800 disabled:cursor-wait disabled:opacity-70"
            >
              {isShowingAllCategories && (
                <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
              )}
              {isShowingAllCategories
                ? "Loading..."
                : showAllCategories
                  ? "Show less"
                  : "View all"}
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {loading ? (
          <div
            role="status"
            className="flex items-center gap-2 text-sm text-gray-500"
          >
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-orange-700" />
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/60 p-5 text-sm text-gray-600">
            No food categories are available yet.
          </p>
        ) : (
          <div
            aria-busy={isShowingAllCategories}
            className="dashboard-stagger-children dashboard-category-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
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
                className={`group flex min-h-24 w-full items-center gap-3 rounded-2xl border p-3 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  selectedCategoryId === category.id
                    ? "border-orange-400 bg-orange-50 ring-2 ring-orange-100"
                    : "border-gray-100 bg-white hover:border-orange-200"
                }`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-orange-50 text-orange-700 transition group-hover:bg-orange-100">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Utensils size={21} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-gray-900">
                    {category.name}
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    {category.food_count}{" "}
                    {category.food_count === 1 ? "dish" : "dishes"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-700">
              Local favorites
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
              Popular restaurants
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Discover great food from kitchens near you
            </p>
          </div>
          <Link
            href="/restaurants"
            className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 px-4 py-2 text-sm font-semibold text-orange-800 transition hover:border-orange-300 hover:bg-orange-50"
          >
            See all <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {restaurantError && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {restaurantError}
          </p>
        )}
        {restaurantsLoading && restaurants.length === 0 && !restaurantError && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-5 text-sm text-gray-500"
          >
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-orange-700" aria-hidden="true" />
            Loading restaurants...
          </div>
        )}
        {restaurants.length > 0 && (
          <div className="dashboard-stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.slice(0, 3).map((restaurant) => (
              <Link
                key={restaurant.id}
                href={`/restaurants/${encodeURIComponent(restaurant.id)}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                <div className="relative h-32 overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-orange-200">
                  {restaurant.cover_image_url ? (
                    <img
                      src={restaurant.cover_image_url}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-orange-700">
                      <Store size={38} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  )}
                  {restaurant.review_count > 0 && restaurant.rating !== null && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-gray-900 shadow-sm">
                      <Star
                        size={13}
                        className="fill-amber-400 text-amber-500"
                        aria-hidden="true"
                      />
                      {Number(restaurant.rating).toFixed(1)}
                    </span>
                  )}
                  {restaurant.logo_url && (
                    <img
                      src={restaurant.logo_url}
                      alt=""
                      className="absolute -bottom-5 left-4 h-12 w-12 rounded-xl border-2 border-white bg-white object-cover shadow-md"
                    />
                  )}
                </div>
                <div className={`p-4 ${restaurant.logo_url ? "pt-7" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-gray-900">
                      {restaurant.name}
                    </h3>
                    {restaurant.review_count > 0 && (
                      <span className="shrink-0 text-[11px] text-gray-500">
                        {restaurant.review_count}{" "}
                        {restaurant.review_count === 1 ? "review" : "reviews"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                    {restaurant.address}
                  </p>
                  {restaurant.categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {restaurant.categories.slice(0, 2).map((category) => (
                        <span
                          key={category}
                          className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-medium text-orange-800"
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-800">
                    View restaurant
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
        {!restaurantsLoading && restaurants.length === 0 && !restaurantError && (
          <p className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/60 p-5 text-sm text-gray-600">
            No restaurants are available yet. Check back soon.
          </p>
        )}
      </section>
    </div>
  );
}
