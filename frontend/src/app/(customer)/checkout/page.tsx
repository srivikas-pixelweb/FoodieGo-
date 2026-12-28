"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { ArrowLeft, MapPin, ShoppingBag } from "lucide-react";
import LoginPrompt from "@/components/common/LoginPrompt";
import {
  getCurrentCustomerAddress,
  type CustomerAddress,
} from "@/services/address.service";
import {
  getCart,
  type CartItem,
} from "@/services/cart.service";
import { placeCustomerOrder } from "@/services/order.service";

const getRequestErrorMessage = (error: unknown) =>
  isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? "Please try again."
    : error instanceof Error
      ? error.message
      : "Please try again.";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [address, setAddress] = useState<CustomerAddress | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrderIds, setPlacedOrderIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    const loadCheckout = async () => {
      if (!sessionStorage.getItem("token")) {
        setAuthenticated(false);
        setLoading(false);
        return;
      }

      setAuthenticated(true);
      try {
        const [cart, currentAddress] = await Promise.all([
          getCart(),
          getCurrentCustomerAddress(),
        ]);

        if (active) {
          setItems(cart);
          setAddress(currentAddress);
        }
      } catch (loadError: unknown) {
        if (active) {
          setError(`Could not load checkout details. ${getRequestErrorMessage(loadError)}`);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadCheckout();

    return () => {
      active = false;
    };
  }, []);

  const restaurantGroups = useMemo(() => {
    const groups = new Map<string, { name: string; items: CartItem[] }>();

    for (const item of items) {
      const group = groups.get(item.restaurantId) ?? {
        name: item.restaurantName,
        items: [],
      };
      group.items.push(item);
      groups.set(item.restaurantId, group);
    }

    return [...groups.entries()].map(([restaurantId, group]) => ({
      restaurantId,
      ...group,
    }));
  }, [items]);

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items]
  );

  const handlePlaceOrder = async () => {
    if (!address || restaurantGroups.length !== 1 || placingOrder) {
      return;
    }

    setPlacingOrder(true);
    setError(null);
    setPlacedOrderIds([]);

    try {
      const [group] = restaurantGroups;
      const result = await placeCustomerOrder({
        restaurant_id: group.restaurantId,
        address_id: address.id,
        items: group.items.map((item) => ({
          food_item_id: item.foodId,
          quantity: item.quantity,
        })),
      });
      setItems([]);
      setPlacedOrderIds([result.order.id]);
    } catch (orderError: unknown) {
      try {
        setItems(await getCart());
      } catch (refreshError: unknown) {
        console.error(
          "Could not refresh cart after checkout failure:",
          refreshError
        );
      }

      setError(getRequestErrorMessage(orderError));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="min-h-[70vh] bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-800 hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to cart
        </Link>

        <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review your delivery address and confirm your order.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {authenticated === false ? (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
            <LoginPrompt message="Please log in to place your order." />
          </section>
        ) : loading ? (
          <p className="mt-8 text-sm text-gray-500">Loading checkout...</p>
        ) : placedOrderIds.length > 0 && items.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-green-200 bg-white p-8 text-center">
            <ShoppingBag
              size={38}
              className="mx-auto text-green-700"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Your order is placed
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Order confirmation is available in your order history.
            </p>
            <Link
              href="/orders"
              className="mt-6 inline-flex rounded-lg bg-orange-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
            >
              View your orders
            </Link>
          </section>
        ) : items.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <ShoppingBag
              size={38}
              className="mx-auto text-orange-700"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Your cart is empty
            </h2>
            <Link
              href="/restaurants"
              className="mt-6 inline-flex rounded-lg bg-orange-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-800"
            >
              Browse restaurants
            </Link>
          </section>
        ) : (
          <>
            {restaurantGroups.length > 1 && (
              <section
                role="alert"
                className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
              >
                <p>
                  Checkout supports items from one restaurant only. Choose a
                  restaurant below and add an item from its menu; confirming
                  the switch will remove other restaurants' items and keep
                  items from the selected restaurant.
                </p>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {restaurantGroups.map((group) => (
                    <li key={group.restaurantId}>
                      <Link
                        href={`/restaurants/${group.restaurantId}`}
                        className="font-semibold underline underline-offset-2"
                      >
                        {group.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className="space-y-5">
                <section className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex items-center gap-2">
                    <MapPin
                      size={18}
                      className="text-orange-800"
                      aria-hidden="true"
                    />
                    <h2 className="text-lg font-bold text-gray-900">
                      Delivery address
                    </h2>
                  </div>
                  {address ? (
                    <address className="mt-3 not-italic text-sm leading-6 text-gray-700">
                      {address.addressLine}
                      <br />
                      {address.city}, {address.pincode}
                    </address>
                  ) : (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600">
                        Add a delivery address before placing your order.
                      </p>
                      <Link
                        href="/profile"
                        className="mt-2 inline-block text-sm font-semibold text-orange-800 hover:underline"
                      >
                        Add address in your profile
                      </Link>
                    </div>
                  )}
                  {address && (
                    <Link
                      href="/profile"
                      className="mt-2 inline-block text-xs font-semibold text-orange-800 hover:underline"
                    >
                      Change address
                    </Link>
                  )}
                </section>

                <section className="space-y-4">
                  {restaurantGroups.map((group) => (
                    <article
                      key={group.restaurantId}
                      className="rounded-2xl border border-gray-200 bg-white p-5"
                    >
                      <h2 className="font-bold text-gray-900">{group.name}</h2>
                      <ul className="mt-3 divide-y divide-gray-100">
                        {group.items.map((item) => (
                          <li
                            key={item.foodId}
                            className="flex justify-between gap-4 py-3 text-sm"
                          >
                            <span className="text-gray-700">
                              {item.quantity} × {item.name}
                            </span>
                            <span className="shrink-0 font-semibold text-gray-900">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </section>
              </div>

              <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Order summary
                </h2>
                <div className="my-4 space-y-3 border-y border-gray-100 py-4 text-sm">
                  <div className="flex justify-between gap-4 text-gray-600">
                    <span>Items ({items.length})</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between gap-4 text-gray-600">
                    <span>Restaurant</span>
                    <span className="text-right">
                      {restaurantGroups.length === 1
                        ? restaurantGroups[0].name
                        : "Choose one restaurant"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 font-bold text-gray-900">
                    <span>Total</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handlePlaceOrder()}
                  disabled={
                    placingOrder || !address || restaurantGroups.length !== 1
                  }
                  className="w-full rounded-lg bg-orange-700 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {placingOrder ? "Placing order..." : "Place order"}
                </button>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
