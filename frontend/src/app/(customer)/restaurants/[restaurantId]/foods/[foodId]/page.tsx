"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Utensils,
} from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import {
  getApprovedRestaurants,
  getPublicFoods,
  type PublicFood,
  type PublicRestaurant,
} from "@/features/restaurant/services/manager.service";
import { addToCart } from "@/services/cart.service";

export default function FoodDetailsPage() {
  const { restaurantId, foodId } = useParams<{
    restaurantId: string;
    foodId: string;
  }>();
  const [food, setFood] = useState<PublicFood | null>(null);
  const [restaurant, setRestaurant] = useState<PublicRestaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartError, setCartError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const closeLoginPrompt = useCallback(() => setShowLoginPrompt(false), []);
  const [addedToCart, setAddedToCart] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([getPublicFoods(), getApprovedRestaurants()])
      .then(([foods, restaurants]) => {
        if (!active) return;
        const selectedFood = foods.find(
          (item) =>
            item.id === foodId && item.restaurant_id === restaurantId
        );
        setFood(selectedFood ?? null);
        setRestaurant(
          restaurants.find((item) => item.id === restaurantId) ?? null
        );
      })
      .catch(() => {
        if (active) setError("Could not load this dish. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [foodId, restaurantId]);

  const handleAddToCart = async () => {
    if (!food) return;
    if (!sessionStorage.getItem("token")) {
      setShowLoginPrompt(true);
      return;
    }

    setShowLoginPrompt(false);
    setCartError(null);
    setAddingToCart(true);
    try {
      const added = await addToCart(food, quantity);
      if (added) {
        setAddedToCart(true);
        window.setTimeout(() => setAddedToCart(false), 1200);
      }
    } catch (addError: unknown) {
      console.error("Could not add food to cart:", addError);
      setCartError("Could not add this dish to your cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <main className="min-h-[70vh] bg-[#F8F7F6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href={`/restaurants/${restaurantId}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-orange-800 hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to {restaurant?.name ?? "restaurant"}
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
              aria-label="Loading dish details"
            />
          </div>
        ) : !error && (!food || !restaurant) ? (
          <section className="rounded-2xl border border-[#EAE6E3] bg-white px-6 py-16 text-center">
            <h1 className="text-xl font-bold text-gray-900">Dish not found</h1>
            <p className="mt-2 text-sm text-gray-500">
              This dish may no longer be available.
            </p>
          </section>
        ) : food && restaurant ? (
          <section className="overflow-hidden rounded-2xl border border-[#E5E2DF] bg-white shadow-sm">
            <div className="grid md:grid-cols-2">
              <div className="min-h-64 bg-gradient-to-br from-orange-50 to-amber-100 md:min-h-[430px]">
                {food.category_image_url ? (
                  <img
                    src={food.category_image_url}
                    alt={food.name}
                    className="h-full min-h-64 w-full object-cover md:min-h-[430px]"
                  />
                ) : (
                  <div className="flex h-full min-h-64 items-center justify-center md:min-h-[430px]">
                    <Utensils
                      size={56}
                      className="text-orange-700"
                      aria-hidden="true"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-col p-5 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {food.category_name && (
                    <span className="rounded-full bg-orange-100 px-2.5 py-1 font-semibold text-orange-800">
                      {food.category_name}
                    </span>
                  )}
                  <span className="text-gray-500">{restaurant.name}</span>
                  {restaurant.review_count > 0 && (
                    <span className="inline-flex items-center gap-1 text-gray-600">
                      <Star
                        size={13}
                        fill="currentColor"
                        className="text-amber-500"
                        aria-hidden="true"
                      />
                      {Number(restaurant.rating).toFixed(1)}
                      <span>({restaurant.review_count} reviews)</span>
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#222222] sm:text-3xl">
                  {food.name}
                </h1>
                <p className="mt-3 text-xl font-bold text-orange-800">
                  ₹{Number(food.price).toFixed(2)}
                </p>
                <p className="mt-4 text-sm leading-6 text-gray-600">
                  Available from {restaurant.name}
                  {food.category_name ? ` in ${food.category_name}.` : "."}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 border-y border-gray-100 py-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Category</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {food.category_name ?? "Menu item"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Restaurant</p>
                    <p className="mt-1 truncate font-semibold text-gray-900">
                      {restaurant.name}
                    </p>
                  </div>
                </div>

                <div className="mt-auto pt-6">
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
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <span className="text-sm font-semibold text-gray-600">
                      Quantity
                    </span>
                    <div className="inline-flex h-11 items-center justify-between gap-4 rounded-lg border border-gray-200 px-3">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={quantity <= 1}
                        onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                        className="text-gray-600 hover:text-orange-800 disabled:opacity-40"
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <span className="min-w-5 text-center text-sm font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((current) => current + 1)}
                        className="text-gray-600 hover:text-orange-800"
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={addingToCart}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-orange-700 px-4 text-sm font-semibold text-white hover:bg-orange-800"
                    >
                      {addedToCart ? (
                        <>
                          <Check size={17} aria-hidden="true" />
                          Added to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={17} aria-hidden="true" />
                          Add to Cart · ₹
                          {(Number(food.price) * quantity).toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
