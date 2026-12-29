"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import {
  CART_UPDATED_EVENT,
  getCart,
  removeFromCart,
  updateCartQuantity,
  type CartItem,
} from "@/services/cart.service";
import LoginPrompt from "@/components/common/LoginPrompt";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const authenticated = Boolean(sessionStorage.getItem("token"));
    setIsAuthenticated(authenticated);
    if (!authenticated) {
      setLoading(false);
      return;
    }

    const syncCart = async () => {
      try {
        const cart = await getCart();
        if (active) {
          setItems(cart);
          setError(null);
        }
      } catch (loadError: unknown) {
        if (active) {
          console.error("Could not load cart:", loadError);
          setError("Could not load your cart. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void syncCart();
    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    window.addEventListener("focus", syncCart);

    return () => {
      active = false;
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      window.removeEventListener("focus", syncCart);
    };
  }, []);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  );
  const restaurants = useMemo(
    () =>
      [
        ...new Map(
          items.map((item) => [item.restaurantId, item.restaurantName])
        ).entries(),
      ].map(([id, name]) => ({ id, name })),
    [items]
  );

  const changeQuantity = async (item: CartItem, quantity: number) => {
    try {
      await updateCartQuantity(item.foodId, quantity);
      setError(null);
    } catch (updateError: unknown) {
      console.error("Could not update cart quantity:", updateError);
      setError("Could not update the item quantity. Please try again.");
    }
  };

  const deleteItem = async (foodId: string) => {
    try {
      await removeFromCart(foodId);
      setError(null);
    } catch (removeError: unknown) {
      console.error("Could not remove cart item:", removeError);
      setError("Could not remove the item. Please try again.");
    }
  };

  return (
    <main className="min-h-[70vh] bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {isAuthenticated === false ? (
          <section className="mx-auto max-w-2xl">
            <h1 className="mb-4 text-2xl font-bold text-gray-900">
              Login to view your cart
            </h1>
            <LoginPrompt message="Please log in first to view and manage your cart." />
          </section>
        ) : isAuthenticated === null ? (
          <p className="text-center text-sm text-gray-500">Checking login...</p>
        ) : loading ? (
          <p className="text-center text-sm text-gray-500">Loading cart...</p>
        ) : (
          <>
        {error && (
          <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
            <p className="mt-1 text-sm text-gray-500">
              Review your selected dishes before checkout.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-orange-800 hover:underline"
          >
            Add more items
          </Link>
        </div>

        {restaurants.length > 1 && (
          <section
            role="status"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
          >
            <p>
              Your existing cart has items from multiple restaurants. Choose
              one restaurant below and add an item to switch; after you confirm,
              the other restaurant items will be removed.
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {restaurants.map((restaurant) => (
                <li key={restaurant.id}>
                  <Link
                    href={`/restaurants/${restaurant.id}`}
                    className="font-semibold underline underline-offset-2"
                  >
                    {restaurant.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {items.length === 0 ? (
          <section className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <ShoppingBag
              size={38}
              className="mx-auto text-orange-700"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Browse the menu and add dishes you would like to order.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex rounded-lg bg-orange-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
            >
              Browse dishes
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section aria-label="Cart items" className="space-y-3">
              {items.map((item) => (
                <article
                  key={item.foodId}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-nowrap"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-800">
                      <ShoppingBag size={24} aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-bold text-gray-900">
                      {item.name}
                    </h2>
                    <p className="mt-1 truncate text-xs text-gray-500">
                      {item.restaurantName}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-orange-800">
                      ₹{item.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center gap-3 rounded-lg border border-gray-200 px-2 py-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => changeQuantity(item, item.quantity - 1)}
                        className="rounded p-0.5 text-gray-600 hover:bg-gray-100"
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span className="min-w-4 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => changeQuantity(item, item.quantity + 1)}
                        className="rounded p-0.5 text-gray-600 hover:bg-gray-100"
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => deleteItem(item.foodId)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
              <div className="my-4 space-y-3 border-y border-gray-100 py-4 text-sm">
                <div className="flex justify-between gap-4 text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
              </div>
              {restaurants.length === 1 ? (
                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-700 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-800"
                >
                  Proceed to checkout
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-lg bg-gray-300 px-4 py-3 text-sm font-semibold text-gray-600"
                >
                  Choose one restaurant to continue
                </button>
              )}
              <p className="mt-3 text-center text-xs text-gray-500">
                Orders can include items from one restaurant only.
              </p>
            </aside>
          </div>
        )}
          </>
        )}
      </div>
    </main>
  );
}
