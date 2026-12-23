"use client";

import React, { useEffect, useState } from "react";
import ExploreAndPopular from "../components/ExploreAndPopular";
import RecommendedForYou from "../components/RecommendedForYou";
import LoginPrompt from "@/components/common/LoginPrompt";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setShowLoginPrompt(true);
    }
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Hook up your search/filter logic here
    console.log("Searching for:", searchQuery);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Hero Section (inline, not a separate component) */}
<section className="bg-white p-8 border border-gray-200 rounded-3xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 text-xs font-medium px-3 py-1.5 rounded-full">
              <span>⚡</span>
              <span>Average delivery in 28 mins</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
              Delicious Food, Delivered Fast!
            </h1>

            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
              Order from top-rated neighborhood kitchens, wood-fired pizzerias,
              and authentic curry houses—tracked live from kitchen to doorstep.
            </p>

            <form
              onSubmit={handleSearch}
              className="flex items-center bg-white border border-gray-200 rounded-2xl p-1.5 shadow-sm focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition"
            >
              <span className="pl-3.5 pr-2 text-gray-400" aria-hidden="true">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, pizza, biryani, burgers..."
                className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none py-2"
              />
              <button
                type="submit"
                className="bg-orange-700 hover:bg-orange-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shrink-0 transition-colors cursor-pointer"
              >
                Find Food
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-6 text-xs text-gray-600 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-orange-600 font-bold">✓</span>
                250+ curated restaurants
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-orange-600">🚚</span>
                Live GPS courier tracking
              </span>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-80 w-full rounded-3xl overflow-hidden shadow-sm border border-gray-100">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"
                alt="Weekend Feast Combo spread with pizza, burger, curry, and salad"
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-x-4 bottom-4 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-md flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Weekend Feast Combo
                  </p>
                  <p className="text-xs text-gray-500">
                    Free delivery on orders $35+
                  </p>
                </div>
                <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shrink-0">
                  25% OFF
                </span>
              </div>
            </div>
          </div>
        </section>

        {showLoginPrompt && (
          <LoginPrompt message="Please log in first to add food to your cart." />
        )}
        <ExploreAndPopular />
        <RecommendedForYou />
      </div>
    </main>
  );
}