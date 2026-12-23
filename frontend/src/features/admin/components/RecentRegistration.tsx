export default function RecentRegistrations() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          Recent Registrations
        </h2>

        <span className="text-[10px] font-semibold text-orange-700">
          All →
        </span>
      </div>

      <div className="flex h-32 items-center justify-center">
        <p className="text-xs text-gray-400">
          Registrations API not connected yet
        </p>
      </div>
    </div>
  );
}