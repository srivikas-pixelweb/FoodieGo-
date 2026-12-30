"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  MapPin,
  ShoppingCart,
  Star,
  Utensils,
} from "lucide-react";
import {
  getApprovedRestaurants,
  getPublicFoods,
  type PublicFood,
  type PublicRestaurant,
} from "@/features/restaurant/services/manager.service";
import { addToCart } from "@/services/cart.service";
import LoginPrompt from "@/components/common/LoginPrompt";

export default function RestaurantMenuPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const [restaurant, setRestaurant] = useState<PublicRestaurant | null>(null);
  const [foods, setFoods] = useState<PublicFood[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [addedFoodId, setAddedFoodId] = useState<string | null>(null);
  const [addingFoodId, setAddingFoodId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const closeLoginPrompt = useCallback(() => setShowLoginPrompt(false), []);

  useEffect(() => {
    let active = true;

    Promise.all([getApprovedRestaurants(), getPublicFoods()])
      .then(([restaurants, availableFoods]) => {
        if (!active) return;
        setRestaurant(
          restaurants.find((item) => item.id === restaurantId) ?? null
        );
        setFoods(
          availableFoods.filter((food) => food.restaurant_id === restaurantId)
        );
      })
      .catch(() => {
        if (active) {
          setError("Could not load this restaurant menu. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const categories = useMemo(
    () => [
      ...new Set(
        foods
          .map((food) => food.category_name)
          .filter((name): name is string => Boolean(name))
      ),
    ],
    [foods]
  );

  const filteredFoods = useMemo(
    () =>
      selectedCategory
        ? foods.filter((food) => food.category_name === selectedCategory)
        : foods,
    [foods, selectedCategory]
  );

  const handleAddToCart = async (food: PublicFood) => {
    if (!sessionStorage.getItem("token")) {
      setShowLoginPrompt(true);
      return;
    }

    setShowLoginPrompt(false);
    setCartError(null);
    setAddingFoodId(food.id);
    try {
      const added = await addToCart(food);
      if (added) {
        setAddedFoodId(food.id);
        window.setTimeout(() => setAddedFoodId(null), 1200);
      }
    } catch (addError: unknown) {
      console.error("Could not add food to cart:", addError);
      setCartError("Could not add this dish to your cart. Please try again.");
    } finally {
      setAddingFoodId(null);
    }
  };

  return (
    <main className="customer-dashboard-background min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="dashboard-stagger-sections mx-auto max-w-7xl">
        <Link
          href="/restaurants"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#EAE6E3] bg-white px-4 py-2 text-sm font-semibold text-orange-800 shadow-sm transition hover:bg-orange-50"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to restaurants
        </Link>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-24">
            <div
              className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600"
              aria-label="Loading restaurant menu"
            />
          </div>
        ) : !error && !restaurant ? (
          <section className="rounded-2xl border border-[#EAE6E3] bg-white px-6 py-16 text-center">
            <h1 className="text-xl font-bold text-gray-900">
              Restaurant not found
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              This restaurant may no longer be available.
            </p>
          </section>
        ) : restaurant ? (
          <>
            <section className="grid gap-5 rounded-2xl border border-[#E5E2DF] bg-white p-4 shadow-sm md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] md:items-center md:p-5">
              <div className="h-52 overflow-hidden rounded-xl bg-orange-50 sm:h-60">
                {restaurant.cover_image_url ? (
                  <img
                    src={restaurant.cover_image_url}
                    alt={`${restaurant.name} restaurant`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-200">
                    <Utensils size={42} className="text-orange-800" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {restaurant.categories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-800"
                    >
                      {category}
                    </span>
                  ))}
                </div>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#222222] sm:text-3xl">
                  {restaurant.name}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-[#5A5552]">
                  <MapPin size={15} className="shrink-0" aria-hidden="true" />
                  {restaurant.address}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#EAE6E3] bg-[#FAF9F8] p-3">
                    <p className="text-[11px] text-gray-500">Menu items</p>
                    <p className="mt-1 text-sm font-bold text-gray-900">
                      {foods.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EAE6E3] bg-[#FAF9F8] p-3">
                    <p className="text-[11px] text-gray-500">Categories</p>
                    <p className="mt-1 text-sm font-bold text-gray-900">
                      {categories.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#EAE6E3] bg-[#FAF9F8] p-3">
                    <p className="text-[11px] text-gray-500">Rating</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-gray-900">
                      {restaurant.review_count > 0 ? (
                        <>
                          <Star
                            size={14}
                            fill="currentColor"
                            className="text-amber-500"
                            aria-hidden="true"
                          />
                          {Number(restaurant.rating).toFixed(1)}
                          <span className="font-normal text-gray-500">
                            ({restaurant.review_count})
                          </span>
                        </>
                      ) : (
                        "No reviews yet"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-8">
              {showLoginPrompt && (
                <LoginPrompt
                  message="Please log in first to add food to your cart."
                  presentation="modal"
                  onClose={closeLoginPrompt}
                />
              )}
              {cartError && (
                <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {cartError}
                </p>
              )}
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#222222]">Menu</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Available dishes from {restaurant.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2" aria-label="Filter menu by category">
                  <button
                    type="button"
                    aria-pressed={selectedCategory === null}
                    onClick={() => setSelectedCategory(null)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold ${
                      selectedCategory === null
                        ? "bg-orange-700 text-white"
                        : "bg-white text-gray-700 hover:bg-orange-50"
                    }`}
                  >
                    All
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selectedCategory === category}
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold ${
                        selectedCategory === category
                          ? "bg-orange-700 text-white"
                          : "bg-white text-gray-700 hover:bg-orange-50"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {filteredFoods.length === 0 ? (
                <div className="rounded-2xl border border-[#EAE6E3] bg-white px-6 py-12 text-center text-sm text-gray-500">
                  {foods.length === 0
                    ? "This restaurant has no available menu items yet."
                    : "No menu items found in this category."}
                </div>
              ) : (
                <div className="dashboard-stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredFoods.map((food) => (
                    <article
                      key={food.id}
                      className="overflow-hidden rounded-2xl border border-[#E5E2DF] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <Link
                        href={`/restaurants/${restaurantId}/foods/${food.id}`}
                        aria-label={`View ${food.name} details`}
                        className="block h-40 bg-gradient-to-br from-orange-50 to-amber-100"
                      >
                        {food.category_image_url ? (
                          <img
                            src={food.category_image_url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <Utensils
                              size={34}
                              className="text-orange-700"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                      </Link>
                      <div className="p-4">
                        <div className="min-h-12">
                          <h3 className="font-bold text-gray-900">
                            <Link
                              href={`/restaurants/${restaurantId}/foods/${food.id}`}
                              className="hover:text-orange-800"
                            >
                              {food.name}
                            </Link>
                          </h3>
                          {food.category_name && (
                            <p className="mt-1 text-xs text-gray-500">
                              {food.category_name}
                            </p>
                          )}
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                          <Link
                            href={`/restaurants/${restaurantId}/foods/${food.id}`}
                            className="inline-flex items-center gap-1 text-sm font-bold text-gray-900 hover:text-orange-800"
                          >
                            ₹{Number(food.price).toFixed(2)}
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(food)}
                            disabled={addingFoodId === food.id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-700 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-800"
                          >
                            {addedFoodId === food.id ? (
                              <>
                                <Check size={14} aria-hidden="true" />
                                Added
                              </>
                            ) : (
                              <>
                                <ShoppingCart size={14} aria-hidden="true" />
                                Add to Cart
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
