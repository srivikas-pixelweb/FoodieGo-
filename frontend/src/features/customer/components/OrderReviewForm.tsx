"use client";

import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Star } from "lucide-react";
import {
  submitCustomerOrderReview,
  type CustomerOrderReview,
} from "@/services/order.service";

function RatingInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-gray-800">{label}</legend>
      <div className="mt-2 flex gap-1">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            aria-label={`${rating} out of 5 stars`}
            aria-pressed={value === rating}
            onClick={() => onChange(rating)}
            className="rounded p-1 text-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <Star
              size={24}
              aria-hidden="true"
              fill={rating <= value ? "currentColor" : "none"}
            />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function OrderReviewForm({
  orderId,
  restaurantName,
  deliveryPartnerName,
  onSubmitted,
}: {
  orderId: string;
  restaurantName: string;
  deliveryPartnerName: string;
  onSubmitted: (review: CustomerOrderReview) => void;
}) {
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [restaurantComment, setRestaurantComment] = useState("");
  const [deliveryComment, setDeliveryComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (restaurantRating === 0 || deliveryRating === 0) {
      setError("Please rate both the restaurant and delivery partner.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const review = await submitCustomerOrderReview(orderId, {
        restaurantRating,
        restaurantComment,
        deliveryRating,
        deliveryComment,
      });
      onSubmitted(review);
    } catch (requestError: unknown) {
      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ??
              "Could not submit your review."
          : "Could not submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#EAE6E3] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-[#222222]">How was your order?</h2>
      <p className="mt-1 text-sm text-gray-600">
        Your feedback helps {restaurantName} and {deliveryPartnerName}.
      </p>

      <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <RatingInput
              label={`Rate ${restaurantName}`}
              value={restaurantRating}
              onChange={setRestaurantRating}
            />
            <label
              htmlFor="restaurant-review"
              className="mt-3 block text-xs font-medium text-gray-600"
            >
              Comment (optional)
            </label>
            <textarea
              id="restaurant-review"
              value={restaurantComment}
              onChange={(event) => setRestaurantComment(event.target.value)}
              maxLength={1000}
              rows={3}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-orange-700 focus:outline-none focus:ring-1 focus:ring-orange-700"
            />
          </div>
          <div>
            <RatingInput
              label={`Rate ${deliveryPartnerName}`}
              value={deliveryRating}
              onChange={setDeliveryRating}
            />
            <label
              htmlFor="delivery-review"
              className="mt-3 block text-xs font-medium text-gray-600"
            >
              Comment (optional)
            </label>
            <textarea
              id="delivery-review"
              value={deliveryComment}
              onChange={(event) => setDeliveryComment(event.target.value)}
              maxLength={1000}
              rows={3}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-orange-700 focus:outline-none focus:ring-1 focus:ring-orange-700"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-10 rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-800 disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </section>
  );
}
