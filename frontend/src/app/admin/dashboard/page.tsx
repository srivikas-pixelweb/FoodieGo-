
"use client";

type Stat = {
  title: string;
  value: string;
  change: string;
  icon: string;
};

type Order = {
  id: string;
  customer: string;
  restaurant: string;
  amount: string;
  status: "Preparing" | "Active" | "Approved";
};

type Approval = {
  title: string;
  description: string;
  action: string;
};

const stats: Stat[] = [
  {
    title: "Total Users",
    value: "4,180",
    change: "+148 this week",
    icon: "♟",
  },
  {
    title: "Total Restaurants",
    value: "24",
    change: "22 active - 2 pending",
    icon: "▣",
  },
  {
    title: "Total Orders",
    value: "1,842",
    change: "+9.2% vs last month",
    icon: "▤",
  },
  {
    title: "Total Revenue",
    value: "$48,290",
    change: "+12.4% vs last month",
    icon: "▣",
  },
];

const chartData = [
  { day: "Mon", value: 48 },
  { day: "Tue", value: 56 },
  { day: "Wed", value: 62 },
  { day: "Thu", value: 54 },
  { day: "Fri", value: 78 },
  { day: "Sat", value: 76 },
  { day: "Sun", value: 46 },
];

const approvals: Approval[] = [
  {
    title: "2 Restaurant Managers",
    description: "Awaiting verification",
    action: "Review",
  },
  {
    title: "2 New Restaurants",
    description: "Kitchen onboarding",
    action: "Review",
  },
  {
    title: "1 Delivery Partner",
    description: "License & ID check",
    action: "Review",
  },
];

const orders: Order[] = [
  {
    id: "#FG-9488",
    customer: "Maya Lin",
    restaurant: "Saffron Ember Kitchen",
    amount: "$38.49",
    status: "Preparing",
  },
  {
    id: "#FG-9487",
    customer: "Liam Chen",
    restaurant: "Napoli Woodfire",
    amount: "$29.50",
    status: "Active",
  },
  {
    id: "#FG-9486",
    customer: "Sofia Alvarez",
    restaurant: "Umami Bowl",
    amount: "$24.20",
    status: "Approved",
  },
];

const registrations = [
  {
    name: "Bangkok Wok",
    details: "Nob Hill · Today",
    status: "Pending",
    emoji: "🍜",
  },
  {
    name: "Velvet Crumb",
    details: "Marina · Yesterday",
    status: "Pending",
    emoji: "🥐",
  },
  {
    name: "Iron Skillet",
    details: "Hayes Valley · 3d ago",
    status: "Approved",
    emoji: "🍔",
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#f8f8f8] p-4 md:p-6">

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-xs text-gray-500">
            Platform summary across users, partner kitchens, live orders, and pending approvals
          </p>
        </div>

        <button className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50">
          ↻ &nbsp; Refresh Data
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs text-gray-500">{stat.title}</p>
              <span className="text-sm text-orange-700">
                {stat.icon}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              {stat.value}
            </h2>

            <p className="mt-1 text-[10px] font-semibold text-green-600">
              {stat.change}
            </p>
          </div>
        ))}
      </div>

      {/* Chart and Pending Approvals */}
      <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-3">

        {/* Orders Chart */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Orders Overview
            </h2>
            <p className="text-xs text-gray-500">
              Daily completed orders over the past 7 days
            </p>
          </div>

          <div className="flex h-40 items-end justify-around border-b border-gray-100 pb-1">
            {chartData.map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <span className="text-[10px] text-gray-500">
                  {item.value}
                </span>

                <div
                  className={`w-5 rounded-t-md sm:w-9 ${
                    item.day === "Fri" || item.day === "Sat"
                      ? "bg-orange-500"
                      : "bg-orange-100"
                  }`}
                  style={{ height: `${item.value * 1.3}px` }}
                />

                <span className="text-[10px] text-gray-600">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 text-right text-xs font-semibold text-orange-700">
            Total: 428 orders
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              Pending Approvals
            </h2>

            <span className="rounded-full bg-yellow-100 px-3 py-1 text-[10px] font-bold text-yellow-800">
              5 pending
            </span>
          </div>

          <div className="space-y-4">
            {approvals.map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0"
              >
                <div>
                  <h3 className="text-xs font-semibold text-gray-800">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {item.description}
                  </p>
                </div>

                <button className="text-[10px] font-bold text-orange-700 hover:text-orange-900">
                  {item.action}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders and Registrations */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between p-4">
            <h2 className="text-lg font-bold text-gray-900">
              Recent Orders
            </h2>

            <button className="text-[10px] font-semibold text-orange-700">
              View all orders →
            </button>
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
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-gray-100 text-xs text-gray-700"
                  >
                    <td className="px-4 py-4 font-medium">
                      {order.id}
                    </td>
                    <td className="px-4 py-4">{order.customer}</td>
                    <td className="px-4 py-4">{order.restaurant}</td>
                    <td className="px-4 py-4">{order.amount}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                          order.status === "Preparing"
                            ? "bg-orange-100 text-orange-700"
                            : order.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Registrations */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              Recent Registrations
            </h2>

            <button className="text-[10px] font-semibold text-orange-700">
              All →
            </button>
          </div>

          <div className="space-y-4">
            {registrations.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl">
                  {item.emoji}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-semibold text-gray-800">
                    {item.name}
                  </h3>
                  <p className="text-[10px] text-gray-500">
                    {item.details}
                  </p>
                </div>

                <span
                  className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                    item.status === "Pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
