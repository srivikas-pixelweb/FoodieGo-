type DashboardHeaderProps = {
  loading: boolean;
  onRefresh: () => void;
};

export default function DashboardHeader({
  loading,
  onRefresh,
}: DashboardHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard Overview
        </h1>

        <p className="text-xs text-gray-500">
          Platform summary across users, partner kitchens,
          live orders, and pending approvals
        </p>
      </div>

      <button
        onClick={onRefresh}
        disabled={loading}
        className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
      >
        ↻ &nbsp; {loading ? "Refreshing..." : "Refresh Data"}
      </button>
    </div>
  );
}