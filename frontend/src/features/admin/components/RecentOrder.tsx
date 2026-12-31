export default function RecentOrders() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#EEE7E1] bg-white shadow-[0_8px_24px_rgba(34,34,34,0.04)] xl:col-span-2">
      <div className="flex items-center justify-between p-4">
        <h2 className="text-lg font-bold text-gray-900">
          Recent Orders
        </h2>

        <span className="text-[10px] font-semibold text-orange-700">
          View all orders →
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left">
          <thead className="bg-gray-50">
            <tr className="text-[10px] text-gray-500">
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Restaurant</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td
                colSpan={5}
                className="py-12 text-center text-xs text-gray-400"
              >
                Recent orders API not connected yet
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}