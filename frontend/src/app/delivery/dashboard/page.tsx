type DeliveryStat = {
  title: string;
  value: string;
  description: string;
  descriptionColor: string;
};

type DeliveryTrip = {
  orderId: string;
  restaurant: string;
  payout: string;
  status: string;
  statusColor: string;
};

const deliveryStats: DeliveryStat[] = [
  {
    title: "Today's Earnings",
    value: "$142.80",
    description: "Includes $36.50 in tips",
    descriptionColor: "text-gray-500",
  },
  {
    title: "Completed Deliveries",
    value: "9",
    description: "100% on-time today",
    descriptionColor: "text-green-700",
  },
  {
    title: "Courier Rating",
    value: "4.94 ★",
    description: "248 total trips",
    descriptionColor: "text-gray-500",
  },
];

const recentTrips: DeliveryTrip[] = [
  {
    orderId: "#FG-9483",
    restaurant: "Umami Bowl",
    payout: "$11.20",
    status: "Delivered",
    statusColor: "bg-green-100 text-green-700",
  },
  {
    orderId: "#FG-9479",
    restaurant: "Napoli Woodfire",
    payout: "$14.80",
    status: "Delivered",
    statusColor: "bg-green-100 text-green-700",
  },
];

export default function DeliveryPage() {
  return (
    <div className="min-h-screen bg-[#f8f8f8] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Delivery Shift Overview
          </h1>
          <p className="text-xs text-gray-500">
            San Francisco Downtown Zone · Evening Dinner Peak
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deliveryStats.map((stat: DeliveryStat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium text-gray-600">
                {stat.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {stat.value}
              </h2>

              <p className={`mt-1 text-[11px] font-medium ${stat.descriptionColor}`}>
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        {/* Active Delivery Card */}
        <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

          {/* Order Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-900">
                #FG-9485
              </span>

              <span className="rounded-full bg-yellow-100 px-2 py-1 text-[10px] font-semibold text-yellow-800">
                En Route to Customer
              </span>
            </div>

            <p className="text-sm font-bold text-amber-800">
              $13.50 payout (1.4 mi)
            </p>
          </div>

          {/* Pickup and Dropoff */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

            {/* Pickup */}
            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <span className="text-amber-800">▣</span>
                <p className="text-[11px] font-medium text-gray-600">
                  Pickup Kitchen
                </p>
              </div>

              <h3 className="mt-1 text-sm font-bold text-gray-900">
                Saffron Ember Kitchen
              </h3>

              <p className="mt-1 text-[11px] text-gray-500">
                1420 Valencia St · 3 items
              </p>
            </div>

            {/* Dropoff */}
            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <span className="text-amber-800">◎</span>
                <p className="text-[11px] font-medium text-gray-600">
                  Dropoff Customer
                </p>
              </div>

              <h3 className="mt-1 text-sm font-bold text-gray-900">
                Maya Lin
              </h3>

              <p className="mt-1 text-[11px] text-gray-500">
                742 Market St, Apt 4B · Leave at door
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              className="flex items-center gap-2 text-xs font-semibold text-amber-800 hover:text-amber-900"
            >
              <span>▧</span>
              Open Live Route Map
            </button>

            <button
              type="button"
              className="rounded-lg bg-amber-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-900"
            >
              <span className="mr-1">✓</span>
              Mark as Delivered
            </button>
          </div>
        </div>

        {/* Recent Completed Trips */}
        <div className="mb-3 mt-6">
          <h2 className="text-lg font-bold text-gray-900">
            Recent Completed Trips
          </h2>
        </div>

        {/* Trips Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                    Order ID
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                    Restaurant
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                    Payout
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold text-gray-600">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentTrips.map((trip: DeliveryTrip) => (
                  <tr
                    key={trip.orderId}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-800">
                      {trip.orderId}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-700">
                      {trip.restaurant}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-800">
                      {trip.payout}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-semibold ${trip.statusColor}`}
                      >
                        {trip.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
