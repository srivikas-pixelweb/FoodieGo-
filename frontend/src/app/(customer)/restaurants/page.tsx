"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Search, ShoppingBag, Star } from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import {
  getApprovedRestaurants,
  getPublicCategories,
  type PublicCategory,
  type PublicRestaurant,
} from "@/features/restaurant/services/manager.service";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<PublicRestaurant[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [sortBy, setSortBy] = useState<"rating" | "name">("rating");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    setAuthenticated(Boolean(sessionStorage.getItem("token")));
    getApprovedRestaurants()
      .then(setRestaurants)
      .catch(() => setError("Could not load restaurants. Please try again later."))
      .finally(() => setLoading(false));
    getPublicCategories()
      .then(setCategories)
      .catch(() => setCategoryError("Could not load food categories."));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const selectedCategory = categories.find(
      (category) => category.id === selectedCategoryId
    )?.name;
    const matches = restaurants.filter((restaurant) => {
      const matchesCategory =
        !selectedCategory ||
        restaurant.categories.includes(selectedCategory);
      const matchesSearch =
        !query ||
        `${restaurant.name} ${restaurant.address} ${restaurant.categories.join(" ")}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });

    return matches.sort((first, second) => {
      if (sortBy === "name") return first.name.localeCompare(second.name);
      return (
        Number(second.rating ?? 0) - Number(first.rating ?? 0) ||
        first.name.localeCompare(second.name)
      );
    });
  }, [restaurants, categories, search, selectedCategoryId, sortBy]);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 5);

  return (
    <main className="min-h-screen bg-[#F8F7F6]">
      <section className="border-b border-[#EAE6E3] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#222222] sm:text-3xl">
                All Restaurants
              </h1>
              <p className="mt-1 text-sm text-[#78716C]">
                {loading
                  ? "Finding restaurants..."
                  : `Showing ${filtered.length} restaurant${filtered.length === 1 ? "" : "s"}`}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:w-[470px]">
              <label className="relative min-w-0 flex-1">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78716C]"
                  aria-hidden="true"
                />
                <span className="sr-only">Search restaurants or cuisines</span>
                <input
                  type="search"
                  placeholder="Search restaurants or cuisines..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 w-full rounded-full border border-[#E5E2DF] bg-[#FAF9F8] pl-10 pr-4 text-xs text-[#222222] outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </label>
              <label className="relative shrink-0">
                <span className="sr-only">Sort restaurants</span>
                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as "rating" | "name")
                  }
                  className="h-10 w-full rounded-full border border-[#E5E2DF] bg-white px-3 text-xs font-semibold text-[#333333] outline-none focus:border-orange-500 sm:w-40"
                >
                  <option value="rating">Sort: Highest rated</option>
                  <option value="name">Sort: A to Z</option>
                </select>
              </label>
            </div>
          </div>

          {authenticated === false && (
            <div className="mt-4">
              <LoginPrompt message="Please log in first to place an order." />
            </div>
          )}

          {categoryError && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {categoryError}
            </p>
          )}
          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            aria-label="Filter by cuisine"
          >
            <button
              type="button"
              aria-pressed={selectedCategoryId === null}
              onClick={() => setSelectedCategoryId(null)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategoryId === null
                  ? "bg-[#A04100] text-white"
                  : "bg-[#F2F0EE] text-[#44403C] hover:bg-[#EAE6E3]"
              }`}
            >
              All
            </button>
            {visibleCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={selectedCategoryId === category.id}
                onClick={() => setSelectedCategoryId(category.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategoryId === category.id
                    ? "bg-[#A04100] text-white"
                    : "bg-[#F2F0EE] text-[#44403C] hover:bg-[#EAE6E3]"
                }`}
              >
                {category.name}
              </button>
            ))}
            {categories.length > 5 && (
              <button
                type="button"
                aria-expanded={showAllCategories}
                onClick={() => setShowAllCategories((showAll) => !showAll)}
                className="rounded-full px-3 py-2 text-xs font-semibold text-[#A04100] hover:bg-orange-50"
              >
                {showAllCategories ? "Show less" : "View all"}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" aria-label="Loading restaurants" />
          </div>
        ) : !error && filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE6E3] bg-white px-6 py-16 text-center">
            <ShoppingBag size={30} className="mx-auto text-orange-500" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold text-gray-900">
              {restaurants.length === 0 ? "No approved restaurants yet" : "No restaurants found"}
            </h3>
            <p className="mt-2 text-gray-500">
              {restaurants.length === 0
                ? "Check back soon as new restaurants are approved."
                : "Try another restaurant name or location."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((restaurant) => (
              <Link
                key={restaurant.id}
                href={`/restaurants/${restaurant.id}`}
                aria-label={`View ${restaurant.name} menu`}
                className="overflow-hidden rounded-2xl border border-[#E5E2DF] bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative h-40 bg-[#F2F0EE] sm:h-36">
                  {restaurant.cover_image_url ? (
                    <img
                      src={restaurant.cover_image_url}
                      alt={`${restaurant.name} restaurant`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-200">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-xl font-bold text-orange-800">
                        {restaurant.name.slice(0, 1).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {restaurant.review_count > 0 && Number(restaurant.rating) >= 4.5 && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#3F3A36] shadow-sm">
                      Top Rated
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-[#222222]">
                        {restaurant.name}
                      </h2>
                      <p className="mt-0.5 truncate text-xs text-[#78716C]">
                        {restaurant.categories.length > 0
                          ? restaurant.categories.join(" · ")
                          : restaurant.address}
                      </p>
                    </div>
                    {restaurant.review_count > 0 && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
                        <Star size={11} fill="currentColor" aria-hidden="true" />
                        {Number(restaurant.rating).toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between border-t border-[#F0EEEC] pt-2 text-[10px] text-[#5A5552]">
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <MapPin size={12} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{restaurant.address}</span>
                    </span>
                    {restaurant.review_count > 0 && (
                      <span className="shrink-0 pl-2">
                        ({restaurant.review_count})
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
