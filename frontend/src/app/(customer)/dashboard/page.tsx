"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ExploreAndPopular from "../components/ExploreAndPopular";
import RecommendedForYou from "../components/RecommendedForYou";
import {
  getApprovedRestaurants,
  getPublicCategories,
  getPublicFoods,
  type PublicCategory,
  type PublicFood,
  type PublicRestaurant,
} from "@/features/restaurant/services/manager.service";

const heroFoodCards = [
  {
    name: "Juicy burger",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-far-left",
  },
  {
    name: "Fresh pasta",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-mid-left",
  },
  {
    name: "Wood-fired pizza",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-mid-right",
  },
  {
    name: "Fresh sushi",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-far-right",
  },
  {
    name: "Colorful salad",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-left",
  },
  {
    name: "Fluffy pancakes",
    image:
      "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=600&q=85",
    className: "dashboard-food-card-right",
  },
];

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [foods, setFoods] = useState<PublicFood[]>([]);
  const [restaurants, setRestaurants] = useState<PublicRestaurant[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [foodError, setFoodError] = useState("");
  const [restaurantError, setRestaurantError] = useState("");
  const foodSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getPublicCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        if (active) setCategoryError("Could not load food categories.");
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    getPublicFoods()
      .then((data) => {
        if (active) setFoods(data);
      })
      .catch(() => {
        if (active) setFoodError("Could not load available food. Please try again later.");
      })
      .finally(() => {
        if (active) setFoodsLoading(false);
      });
    getApprovedRestaurants()
      .then((data) => {
        if (active) setRestaurants(data);
      })
      .catch(() => {
        if (active) setRestaurantError("Could not load restaurant listings. Please try again later.");
      })
      .finally(() => {
        if (active) setRestaurantsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredFoods = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return foods.filter((food) => {
      const matchesCategory =
        query.length > 0 ||
        selectedCategoryId === null ||
        food.category_id === selectedCategoryId;
      const matchesSearch =
        !query ||
        `${food.name} ${food.category_name ?? ""} ${food.restaurant_name}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [foods, searchQuery, selectedCategoryId]);
  const activeSearchQuery = searchQuery.trim();
  const isSearching = activeSearchQuery.length > 0;

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    window.requestAnimationFrame(() => {
      foodSectionRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  };

  return (
    <main className="customer-dashboard-background min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-14">
        <section
          className={`dashboard-enter-up grid grid-cols-1 items-center gap-8 rounded-3xl border border-gray-200 bg-white ${
            isSearching ? "p-4 sm:p-5" : "p-8 lg:grid-cols-12"
          }`}
        >
          <div
            className={
              isSearching
                ? "mx-auto w-full max-w-3xl"
                : "space-y-5 lg:col-span-6"
            }
          >
            {!isSearching && (
              <>
                <div className="inline-flex items-center gap-1.5 bg-orange-50 text-orange-700 text-xs font-medium px-3 py-1.5 rounded-full">
                  <span>⚡</span>
                  <span>Average delivery in 28 mins</span>
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
                  Delicious Food, Delivered Fast!
                </h1>

                <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
                  Order from top-rated neighborhood kitchens, wood-fired
                  pizzerias, and authentic curry houses—tracked live from
                  kitchen to doorstep.
                </p>
              </>
            )}

            <form
              onSubmit={(event) => event.preventDefault()}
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
                placeholder="Search dishes, categories, or restaurants..."
                className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none py-2"
              />
              <button
                type="submit"
                className="bg-orange-700 hover:bg-orange-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shrink-0 transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {!isSearching && (
              <div className="flex flex-wrap items-center gap-6 text-xs text-gray-600 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-orange-600 font-bold">✓</span>
                  {restaurants.length} approved restaurants
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-orange-600">🚚</span>
                  Live GPS courier tracking
                </span>
              </div>
            )}
          </div>

          {!isSearching && (
            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-80 w-full rounded-3xl overflow-hidden shadow-sm border border-gray-100 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
                {heroFoodCards.map((card) => (
                  <article
                    key={card.name}
                    tabIndex={0}
                    className={`dashboard-food-card ${card.className}`}
                  >
                    <img
                      src={card.image}
                      alt={card.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-left text-xs font-bold text-white">
                      {card.name}
                    </span>
                  </article>
                ))}

                <div className="dashboard-hero-caption pointer-events-none absolute inset-x-4 bottom-4 z-10 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-md flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      Explore local menus
                    </p>
                    <p className="text-xs text-gray-500">
                      Dishes listed by approved FoodieGo restaurants
                    </p>
                  </div>
                  <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shrink-0">
                    {foods.length} dishes
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>

        {isSearching ? (
          <div className="dashboard-enter-up dashboard-entry-delay-1">
            <RecommendedForYou
              foods={filteredFoods}
              loading={foodsLoading}
              error={foodError}
              searchQuery={activeSearchQuery}
            />
          </div>
        ) : (
          <>
            <div className="dashboard-enter-up dashboard-entry-delay-1">
              <ExploreAndPopular
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={handleSelectCategory}
                restaurants={restaurants}
                loading={categoriesLoading}
                restaurantsLoading={restaurantsLoading}
                error={categoryError}
                restaurantError={restaurantError}
              />
            </div>
            <div
              ref={foodSectionRef}
              className="dashboard-enter-up dashboard-entry-delay-2 scroll-mt-24"
            >
              <RecommendedForYou
                foods={filteredFoods}
                loading={foodsLoading}
                error={foodError}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
}