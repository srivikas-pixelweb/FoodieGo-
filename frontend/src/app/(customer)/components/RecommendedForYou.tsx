"use client";
import React from "react";

interface RecommendedItem {
  restaurant: string;
  name: string;
  description: string;
  rating: string;
  reviews: string;
  price: string;
  image: string;
}

const recommendedItems: RecommendedItem[] = [
  {
    restaurant: "Iron Skillet Burger Co.",
    name: "Truffle Smash Burger",
    description:
      "Double seared beef patty, aged cheddar, caramelized onions, and black truffle aioli on toasted brioche.",
    rating: "4.8",
    reviews: "120",
    price: "$15.50",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  },
  {
    restaurant: "Saffron Ember Kitchen",
    name: "Classic Butter Chicken",
    description:
      "Charred tandoori chicken simmered in velvety tomato fenugreek gravy, served with warm garlic naan.",
    rating: "4.9",
    reviews: "340",
    price: "$18.25",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
  },
  {
    restaurant: "Umami Noodle House",
    name: "Crystal Shrimp Har Gow",
    description:
      "Six steamed translucent dumplings filled with sweet tiger prawn, bamboo shoots, and toasted sesame oil.",
    rating: "4.8",
    reviews: "165",
    price: "$13.90",
    image:
      "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=600&q=80",
  },
];

export default function RecommendedForYou() {
  return (
    <section>
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-gray-900">
          Recommended for you
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Chef favorites ordered most in your area
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recommendedItems.map((item) => (
          <div
            key={item.name}
            className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="h-48 w-full overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-4 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-orange-600 font-medium">
                    {item.restaurant}
                  </p>
                  <h3 className="font-bold text-gray-900 text-base mt-0.5">
                    {item.name}
                  </h3>
                </div>
                <span className="text-xs text-gray-600 font-semibold shrink-0 mt-1">
                  <span className="text-amber-500">★</span> {item.rating}{" "}
                  <span className="text-gray-400 font-normal">
                    ({item.reviews})
                  </span>
                </span>
              </div>

              <p className="text-xs text-gray-500 mt-2 leading-relaxed line-clamp-2 flex-1">
                {item.description}
              </p>

              <div className="border-t border-gray-100 mt-4 pt-3 flex items-center justify-between">
                <span className="font-bold text-gray-900 text-base">
                  {item.price}
                </span>
                <button
                  type="button"
                  className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  + Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}