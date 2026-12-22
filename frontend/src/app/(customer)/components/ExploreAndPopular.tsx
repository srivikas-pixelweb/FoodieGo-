"use client";
import React from "react";
import Link from "next/link";
interface Category {
  name: string;
  spots: string;
  image: string;
}

interface Restaurant {
  name: string;
  cuisine: string;
  rating: string;
  time: string;
  delivery: string;
  badge: string | null;
  badgeColor: string;
  image: string;
}

const categories: Category[] = [
  {
    name: "Pizza",
    spots: "45 spots",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Burgers",
    spots: "32 spots",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Indian",
    spots: "38 spots",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Chinese",
    spots: "24 spots",
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Desserts",
    spots: "19 spots",
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=300&q=80",
  },
];

const popularRestaurants: Restaurant[] = [
  {
    name: "Saffron Ember Kitchen",
    cuisine: "Indian · Tandoor · Curry",
    rating: "4.8",
    time: "20-30 min",
    delivery: "$1.99 delivery",
    badge: "20% OFF",
    badgeColor: "bg-orange-500 text-white",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Forno Napoli Woodfire",
    cuisine: "Pizza · Neapolitan · Pasta",
    rating: "4.9",
    time: "15-25 min",
    delivery: "Free delivery",
    badge: "Top Rated",
    badgeColor: "bg-white text-gray-900",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Umami Noodle House",
    cuisine: "Chinese · Dim Sum · Ramen",
    rating: "4.7",
    time: "25-35 min",
    delivery: "$2.49 delivery",
    badge: null,
    badgeColor: "",
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
  },
];

export default function ExploreAndPopular() {
  return (
    <div className="space-y-12">
      {/* Explore by Category */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Explore by category
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Pick a craving to filter nearby restaurants
            </p>
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="group bg-white border border-gray-100 rounded-2xl p-5 flex flex-col items-center text-center shadow-sm hover:shadow-md hover:border-orange-200 transition-all"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden mb-3 ring-2 ring-gray-50 group-hover:ring-orange-100 transition">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">{cat.name}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{cat.spots}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Restaurants */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Popular restaurants
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Top-rated kitchens delivering to Downtown right now
            </p>
          </div>
          <Link
          href="/restaurants"
            type="button"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            See all restaurants →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {popularRestaurants.map((restaurant) => (
            <div
              key={restaurant.name}
              className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="relative h-48 w-full">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
                {restaurant.badge && (
                  <span
                    className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${restaurant.badgeColor}`}
                  >
                    {restaurant.badge}
                  </span>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">
                      {restaurant.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {restaurant.cuisine}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-bold px-2 py-1 rounded-md shrink-0">
                    ★ {restaurant.rating}
                  </span>
                </div>

                <div className="border-t border-gray-100 mt-4 pt-3 flex items-center justify-between text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <svg
                      className="w-3.5 h-3.5 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {restaurant.time}
                  </span>
                  <span className="font-medium text-gray-700">
                    {restaurant.delivery}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}