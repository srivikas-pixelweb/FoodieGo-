
"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Search,
  MapPin,
  Star,
  Clock,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";

interface Restaurant {
  id: number;
  name: string;
  category: string;
  cuisine: string;
  rating: number;
  time: string;
  timeValue: number;
  delivery: string;
  deliveryFee: number;
  badge: string | null;
  badgeColor: string;
  image: string;
}

const categories: string[] = [
  "All",
  "Pizza",
  "Burgers",
  "Indian",
  "Chinese",
  "Biryani",
  "Desserts",
  "Healthy",
];

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("recommended");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // Fetch restaurants from API
  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem("token")));

    const fetchRestaurants = async () => {
      try {
        // const response = await axios.get<Restaurant[]>(
        //   "/api/restaurants"
        // );

        // setRestaurants(response.data);
      } catch (error) {
        console.error("Restaurant API error:", error);
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // Search, filter and sort restaurants
  const filteredRestaurants = useMemo(() => {
    let result = [...restaurants];

    // Category filter
    if (selectedCategory !== "All") {
      result = result.filter(
        (restaurant) =>
          restaurant.category.toLowerCase() ===
          selectedCategory.toLowerCase()
      );
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      result = result.filter(
        (restaurant) =>
          restaurant.name.toLowerCase().includes(query) ||
          restaurant.cuisine.toLowerCase().includes(query) ||
          restaurant.category.toLowerCase().includes(query)
      );
    }

    // Sorting
    if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "delivery") {
      result.sort((a, b) => a.timeValue - b.timeValue);
    } else if (sortBy === "price-low") {
      result.sort((a, b) => a.deliveryFee - b.deliveryFee);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.deliveryFee - a.deliveryFee);
    }

    return result;
  }, [restaurants, selectedCategory, searchQuery, sortBy]);

  return (
    <main className="min-h-screen bg-orange-50/40">
      {/* Header Section */}
      <section className="bg-white border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl">
            <p className="text-orange-600 font-semibold text-sm mb-3">
              DISCOVER GREAT FOOD
            </p>

            <h1 className="text-3xl md:text-5xl font-bold text-gray-900">
              Explore Restaurants
            </h1>

            <p className="text-gray-500 mt-4 text-base md:text-lg">
              Discover your favourite restaurants and order
              delicious food delivered to your doorstep.
            </p>
            {isAuthenticated === false && (
              <div className="mt-5">
                <LoginPrompt message="Please log in first to place an order." />
              </div>
            )}
          </div>

          {/* Search and Sort */}
          <div className="mt-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search restaurants or cuisines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 bg-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="relative md:w-56">
              <SlidersHorizontal
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 bg-white outline-none focus:border-orange-500 appearance-none cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Highest Rating</option>
                <option value="delivery">Fastest Delivery</option>
                <option value="price-low">Lowest Delivery Fee</option>
                <option value="price-high">Highest Delivery Fee</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Restaurant Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Categories */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-5">
            Browse by Category
          </h2>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-orange-400 hover:text-orange-600"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Restaurant Count */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              All Restaurants
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {loading
                ? "Loading restaurants..."
                : `${filteredRestaurants.length} restaurants found`}
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredRestaurants.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 py-20 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-5">
              <ShoppingBag
                size={30}
                className="text-orange-500"
              />
            </div>

            <h3 className="text-xl font-bold text-gray-900">
              No Restaurants Available
            </h3>

            <p className="text-gray-500 mt-2 max-w-md mx-auto">
              There are no restaurants available right now.
              Please check back later.
            </p>
          </div>
        )}

        {/* Restaurant Cards */}
        {!loading && filteredRestaurants.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition duration-300"
              >
                {/* Image */}
                <div className="relative h-52 bg-gray-100">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />

                  {restaurant.badge && (
                    <span
                      className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-bold text-white"
                      style={{
                        backgroundColor: restaurant.badgeColor,
                      }}
                    >
                      {restaurant.badge}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="p-5">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {restaurant.name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {restaurant.cuisine}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg text-sm font-semibold">
                      <Star size={14} fill="currentColor" />
                      {restaurant.rating}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Clock size={16} />
                      {restaurant.time}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <MapPin size={16} />
                      {restaurant.delivery}
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                      Delivery Fee
                    </span>

                    <span className="font-semibold text-gray-900">
                      {restaurant.deliveryFee === 0
                        ? "Free"
                        : `₹${restaurant.deliveryFee}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
