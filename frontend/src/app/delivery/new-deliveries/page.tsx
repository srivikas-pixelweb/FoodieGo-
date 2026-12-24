"use client";

import { useEffect, useState } from "react";
import {
  NewDeliveryRequestCard,
  type RequestStatus,
} from "@/features/delivery/components/NewDeliveryRequestCard";
import type { DeliveryRequestDetails } from "@/features/delivery/components/OrderDetails";

const request: DeliveryRequestDetails = {
  orderId: "FG10245",
  restaurant: "Burger House",
  restaurantDistance: "2.8 km away",
  restaurantRating: "4.5",
  restaurantReviews: "1.2k+ reviews",
  customerAddress: "123 Green Park Street, Chennai - 600028",
  items: [{ name: "Burger Combo", quantity: 1, price: 299 }],
  total: 299,
};

export default function DeliveryRequestPage() {
  const [timeLeft, setTimeLeft] = useState(30);
  const [requestStatus, setRequestStatus] =
    useState<RequestStatus>("pending");

  useEffect(() => {
    if (requestStatus !== "pending") return;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          clearInterval(timer);
          setRequestStatus("expired");
          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [requestStatus]);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-5">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          New delivery request
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review the pickup and drop-off details before responding.
        </p>
      </header>

      <NewDeliveryRequestCard
        request={request}
        timeLeft={timeLeft}
        status={requestStatus}
        onAccept={() => setRequestStatus("accepted")}
        onReject={() => setRequestStatus("rejected")}
      />
    </div>
  );
}
