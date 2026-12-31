"use client";

import { useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Plus } from "lucide-react";
import ManagerAppShell from "@/features/restaurant/components/ManagerAppShell";
import {
  addRestaurantCategory,
  getManagerFoods,
  getRestaurantCategories,
  type ManagerFood,
  type RestaurantCategory,
} from "@/features/restaurant/services/manager.service";

export default function ManagerCategoriesPage() {
  const [categories, setCategories] = useState<RestaurantCategory[]>([]);
  const [foods, setFoods] = useState<ManagerFood[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getRestaurantCategories(), getManagerFoods()])
      .then(([restaurantCategories, restaurantFoods]) => {
        setCategories(restaurantCategories);
        setFoods(restaurantFoods);
      })
      .catch(() => setError("Could not load restaurant categories."))
      .finally(() => setLoading(false));
  }, []);

  const addCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const category = await addRestaurantCategory({
        name: categoryName.trim(),
        imageUrl: imageUrl.trim() || null,
      });
      setCategories((current) =>
        [...current, category].sort((first, second) =>
          first.name.localeCompare(second.name)
        )
      );
      setCategoryName("");
      setImageUrl("");
      setShowForm(false);
    } catch (requestError: unknown) {
      if (isAxiosError<{ message?: string }>(requestError)) {
        setError(
          requestError.response?.data?.message ?? "Could not add category."
        );
      } else {
        setError("Could not add category.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <ManagerAppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Categories</h1>
          <p className="mt-1 text-sm text-white/75">
            Organize your menu with the available food categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError("");
            setShowForm((current) => !current);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-900"
        >
          <Plus size={16} aria-hidden="true" />
          {showForm ? "Close" : "Add Category"}
        </button>
      </div>

      <p className="mb-4 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-900">
        Categories are shared across FoodieGo. Add a category for every restaurant to use.
      </p>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={addCategory}
          className="mb-5 grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-[1fr_2fr_auto] md:items-end"
        >
          <label className="text-sm font-semibold text-gray-800">
            Category name
            <input
              required
              maxLength={100}
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-orange-600"
              placeholder="e.g. Starters"
            />
          </label>
          <label className="text-sm font-semibold text-gray-800">
            Image URL
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-orange-600"
              placeholder="https://... (optional)"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-orange-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-900 disabled:opacity-60"
          >
            {saving ? "Adding..." : "Save Category"}
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200 text-xs font-semibold text-gray-600">
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Items in your menu</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={2} className="px-4 py-12 text-center text-sm text-gray-500">
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length ? (
                categories.map((category) => {
                  const count = foods.filter((food) => food.category_id === category.id).length;
                  return (
                    <tr key={category.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {category.image_url ? (
                            <img
                              src={category.image_url}
                              alt=""
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 font-bold text-orange-800">
                              {category.name.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <span className="text-sm font-semibold text-gray-900">
                            {category.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{count}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={2} className="px-4 py-12 text-center text-sm text-gray-500">
                    No categories are available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </ManagerAppShell>
  );
}
