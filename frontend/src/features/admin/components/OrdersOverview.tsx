export default function OrdersOverview() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">
          Orders Overview
        </h2>

        <p className="text-xs text-gray-500">
          Daily completed orders over the past 7 days
        </p>
      </div>

      <div className="flex h-40 items-center justify-center border-b border-gray-100">
        <p className="text-sm text-gray-400">
          Orders chart API not connected yet
        </p>
      </div>

      <div className="mt-3 text-right text-xs font-semibold text-orange-700">
        Chart data unavailable
      </div>
    </div>
  );
}