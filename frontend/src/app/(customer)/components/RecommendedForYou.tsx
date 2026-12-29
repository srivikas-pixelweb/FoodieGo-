"use client";

import Link from "next/link";
import { Check, LoaderCircle, ShoppingCart, Utensils } from "lucide-react";
import { useCallback, useState } from "react";
import type { PublicFood } from "@/features/restaurant/services/manager.service";
import { addToCart } from "@/services/cart.service";
import LoginPrompt from "@/components/common/LoginPrompt";

export default function RecommendedForYou({
  foods,
  loading,
  error,
  searchQuery,
}: {
  foods: PublicFood[];
  loading: boolean;
  error: string;
  searchQuery?: string;
}) {
  const [addedFoodId, setAddedFoodId] = useState<string | null>(null);
  const [addingFoodId, setAddingFoodId] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const closeLoginPrompt = useCallback(() => setShowLoginPrompt(false), []);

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
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900">
          {searchQuery
            ? `Search results for "${searchQuery}"`
            : "Available food"}
        </h2>
        {!searchQuery && (
          <p className="mt-1 text-sm text-gray-500">
            Dishes from approved restaurants, kept up to date with their menus
          </p>
        )}
      </div>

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

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500"
        >
          <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-orange-200 border-t-orange-700" />
          Loading available food...
        </div>
      ) : foods.length === 0 ? (
        <p className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500">
          {searchQuery
            ? `No foods match "${searchQuery}". Try another search.`
            : "No available dishes have been posted yet. Please check back soon."}
        </p>
      ) : (
        <div className="dashboard-stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {foods.map((food) => (
            <article
              key={food.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <Link
                href={`/restaurants/${food.restaurant_id}/foods/${food.id}`}
                aria-label={`View ${food.name} details`}
                className="flex h-32 items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100"
              >
                {food.category_image_url ? (
                  <img
                    src={food.category_image_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Utensils size={32} className="text-orange-700" aria-hidden="true" />
                )}
              </Link>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-gray-900">
                      <Link
                        href={`/restaurants/${food.restaurant_id}/foods/${food.id}`}
                        className="hover:text-orange-800"
                      >
                        {food.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {food.category_name ?? "Menu item"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-orange-800">
                    ₹{Number(food.price).toFixed(2)}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="flex min-w-0 items-center gap-2 text-xs text-gray-600">
                    {food.restaurant_logo_url ? (
                      <img
                        src={food.restaurant_logo_url}
                        alt=""
                        className="h-6 w-6 rounded-md object-cover"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-100 text-orange-800">
                        <LoaderCircle
                          size={15}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                      </span>
                    )}
                    <span className="truncate">{food.restaurant_name}</span>
                  </span>
                  <Link
                    href="/restaurants"
                    className="shrink-0 text-xs font-semibold text-orange-800 hover:underline"
                  >
                    Restaurant
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddToCart(food)}
                  disabled={addingFoodId === food.id}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                >
                  {addedFoodId === food.id ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      Added to cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={16} aria-hidden="true" />
                      Add to cart
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
