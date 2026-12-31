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
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
          Admin control center
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Dashboard Overview
        </h1>

        <p className="mt-1 text-xs text-white/75">
          Platform summary across users, partner kitchens,
          live orders, and pending approvals
        </p>
      </div>

      <button
        onClick={onRefresh}
        disabled={loading}
        className="rounded-[10px] border border-[#DCD7D2] bg-white px-4 py-2.5 text-xs font-semibold text-[#5A5552] shadow-sm transition hover:border-[#CBAA98] hover:text-[#A04100] disabled:cursor-not-allowed disabled:opacity-50"
      >
        ↻ &nbsp; {loading ? "Refreshing..." : "Refresh Data"}
      </button>
    </div>
  );
}