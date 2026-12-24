"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import {
  getApprovedRestaurants,
  type PublicRestaurant,
} from "@/features/restaurant/services/manager.service";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<PublicRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    setAuthenticated(Boolean(localStorage.getItem("token")));
    getApprovedRestaurants()
      .then(setRestaurants)
      .catch(() => setError("Could not load restaurants. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return restaurants;
    return restaurants.filter((restaurant) =>
      `${restaurant.name} ${restaurant.address}`.toLowerCase().includes(query)
    );
  }, [restaurants, search]);

  return (
    <main className="min-h-screen bg-orange-50/40">
      <section className="border-b border-orange-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-semibold text-orange-700">DISCOVER GREAT FOOD</p>
          <h1 className="text-3xl font-bold text-gray-900 md:text-5xl">
            Explore Restaurants
          </h1>
          <p className="mt-4 max-w-2xl text-gray-600">
            Browse restaurants that have been reviewed and approved by FoodieGo.
          </p>
          {authenticated === false && (
            <div className="mt-5">
              <LoginPrompt message="Please log in first to place an order." />
            </div>
          )}
          <label className="relative mt-8 block max-w-2xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search restaurants or locations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </label>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900">Available restaurants</h2>
        <p className="mt-1 text-sm text-gray-500">
          {loading ? "Loading restaurants..." : `${filtered.length} restaurants found`}
        </p>

        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
          </div>
        ) : !error && filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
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
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((restaurant) => (
              <article key={restaurant.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="h-48 bg-gray-100">
                  {restaurant.cover_image_url ? (
                    <img src={restaurant.cover_image_url} alt={`${restaurant.name} cover`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full bg-gradient-to-br from-orange-100 to-amber-200" />
                  )}
                </div>
                <div className="flex items-center gap-4 p-5">
                  {restaurant.logo_url ? (
                    <img src={restaurant.logo_url} alt={`${restaurant.name} logo`} className="h-14 w-14 rounded-xl border border-gray-100 object-cover" />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 font-bold text-orange-800">
                      {restaurant.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-gray-900">{restaurant.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{restaurant.address}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
