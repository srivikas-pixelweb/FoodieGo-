"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Utensils } from "lucide-react";
import ManagerAppShell from "@/features/restaurant/components/ManagerAppShell";
import {
  addManagerFood,
  deleteManagerFood,
  getManagerFoods,
  getRestaurantCategories,
  updateManagerFood,
  type ManagerFood,
  type RestaurantCategory,
} from "@/features/restaurant/services/manager.service";

export default function ManagerFoodsPage() {
  const [foods, setFoods] = useState<ManagerFood[]>([]);
  const [categories, setCategories] = useState<RestaurantCategory[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [draft, setDraft] = useState<ManagerFood | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getManagerFoods(), getRestaurantCategories()])
      .then(([restaurantFoods, restaurantCategories]) => {
        setFoods(restaurantFoods);
        setCategories(restaurantCategories);
      })
      .catch(() => setError("Dishes are available after restaurant approval."))
      .finally(() => setLoading(false));
  }, []);

  const addFood = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const food = await addManagerFood({
        name: name.trim(),
        price: Number(price),
        categoryId: categoryId || null,
      });
      setFoods((current) =>
        [...current, food].sort((first, second) => first.name.localeCompare(second.name))
      );
      setName("");
      setPrice("");
      setCategoryId("");
      setShowAddForm(false);
    } catch {
      setError("Could not add dish. Check its details and try again.");
    } finally {
      setSaving(false);
    }
  };

  const saveFood = async (food: ManagerFood) => {
    setError("");
    try {
      const updated = await updateManagerFood(food.id, {
        name: food.name.trim(),
        price: Number(food.price),
        categoryId: food.category_id,
        isAvailable: food.is_available,
      });
      setFoods((current) =>
        current.map((item) => item.id === food.id ? updated : item)
      );
      setDraft((current) => (current?.id === food.id ? null : current));
    } catch {
      setError(`Could not update ${food.name}. Check its name and price.`);
    }
  };

  const removeFood = async (food: ManagerFood) => {
    const confirmed = window.confirm(
      `Delete ${food.name}? It will also be removed from customers' carts. To hide it for now, edit it and turn off Available instead.`
    );
    if (!confirmed) return;

    setError("");
    try {
      await deleteManagerFood(food.id);
      setFoods((current) => current.filter((item) => item.id !== food.id));
    } catch {
      setError(`Could not delete ${food.name}.`);
    }
  };

  const editFood = (id: string, patch: Partial<ManagerFood>) => {
    setDraft((current) =>
      current?.id === id ? { ...current, ...patch } : current
    );
  };

  return (
    <ManagerAppShell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Food Items</h1>
          <p className="mt-1 text-sm text-white/75">
            Add dishes, update prices, and manage availability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((current) => !current)}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-900"
        >
          <Plus size={16} aria-hidden="true" />
          {showAddForm ? "Close" : "Add Food Item"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {showAddForm && (
        <form
          onSubmit={addFood}
          className="mb-5 grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-[1fr_150px_220px_auto] md:items-end"
        >
          <label className="text-sm font-semibold text-gray-800">
            Dish name
            <input
              required
              minLength={2}
              maxLength={150}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-orange-600"
            />
          </label>
          <label className="text-sm font-semibold text-gray-800">
            Price
            <input
              required
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal outline-none focus:border-orange-600"
            />
          </label>
          <label className="text-sm font-semibold text-gray-800">
            Category
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 font-normal"
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-orange-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-900 disabled:opacity-60"
          >
            {saving ? "Adding..." : "Add Dish"}
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-gray-50">
              <tr className="border-b border-gray-200 text-xs font-semibold text-gray-600">
                <th className="px-4 py-3">Food Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                    Loading dishes...
                  </td>
                </tr>
              ) : foods.length ? (
                foods.map((savedFood) => {
                  const editing = draft?.id === savedFood.id;
                  const food = editing ? draft : savedFood;
                  const category = categories.find((item) => item.id === food.category_id);
                  return (
                    <tr key={food.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex min-w-[220px] items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-orange-50 text-orange-800">
                            {category?.image_url ? (
                              <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <Utensils size={17} aria-hidden="true" />
                            )}
                          </span>
                          {editing ? (
                            <input
                              aria-label={`Name for ${food.name}`}
                              value={food.name}
                              onChange={(event) => editFood(food.id, { name: event.target.value })}
                              className="w-full rounded-lg border border-gray-200 px-2.5 py-2 text-sm font-semibold"
                            />
                          ) : (
                            <span className="text-sm font-semibold text-gray-900">{food.name}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {editing ? (
                          <select
                            aria-label={`Category for ${food.name}`}
                            value={food.category_id ?? ""}
                            onChange={(event) => {
                              const selected = categories.find((item) => item.id === event.target.value);
                              editFood(food.id, {
                                category_id: selected?.id ?? null,
                                category_name: selected?.name ?? null,
                              });
                            }}
                            className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm"
                          >
                            <option value="">No category</option>
                            {categories.map((item) => (
                              <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                          </select>
                        ) : (
                          food.category_name ?? "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                        {editing ? (
                          <input
                            aria-label={`Price for ${food.name}`}
                            type="number"
                            min="0"
                            step="0.01"
                            value={food.price}
                            onChange={(event) => editFood(food.id, { price: event.target.value })}
                            className="w-28 rounded-lg border border-gray-200 px-2.5 py-2 text-sm"
                          />
                        ) : (
                          `₹${Number(food.price).toFixed(2)}`
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {editing ? (
                          <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                            <input
                              type="checkbox"
                              checked={food.is_available}
                              onChange={(event) => editFood(food.id, { is_available: event.target.checked })}
                              className="accent-orange-700"
                            />
                            Available
                          </label>
                        ) : (
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            food.is_available
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}>
                            {food.is_available ? "Available" : "Unavailable"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-3 text-xs font-semibold">
                          {editing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void saveFood(food)}
                                className="text-orange-800 hover:underline"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setDraft(null)}
                                className="text-gray-500 hover:underline"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDraft(savedFood)}
                              className="text-orange-800 hover:underline"
                            >
                              Edit
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void removeFood(savedFood)}
                            className="text-red-700 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                    No dishes added yet.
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
