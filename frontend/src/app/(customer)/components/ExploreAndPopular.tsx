"use client";
import Link from "next/link";

interface Category {
  name: string;
  spots: string;
  image: string;
}

const categories: Category[] = [
  {
    name: "Pizza",
    spots: "45 spots",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Burgers",
    spots: "32 spots",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Indian",
    spots: "38 spots",
    image:
      "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Chinese",
    spots: "24 spots",
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Desserts",
    spots: "19 spots",
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=300&q=80",
  },
];

export default function ExploreAndPopular() {
  return (
    <div className="space-y-12">
      {/* Explore by Category */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Explore by category
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Pick a craving to filter nearby restaurants
            </p>
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="group bg-white border border-gray-100 rounded-2xl p-5 flex flex-col items-center text-center shadow-sm hover:shadow-md hover:border-orange-200 transition-all"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden mb-3 ring-2 ring-gray-50 group-hover:ring-orange-100 transition">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">{cat.name}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{cat.spots}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Restaurants */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Popular restaurants
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Top-rated kitchens delivering to Downtown right now
            </p>
          </div>
          <Link
            href="/restaurants"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            See all restaurants →
          </Link>
        </div>
      </section>
    </div>
  );
}