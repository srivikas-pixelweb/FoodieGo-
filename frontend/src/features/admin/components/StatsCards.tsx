export type Stat = {
  title: string;
  value: string;
  change: string;
  icon: string;
};

type StatsCardsProps = {
  stats: Stat[];
  loading: boolean;
};

export default function StatsCards({
  stats,
  loading,
}: StatsCardsProps) {
  return (
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {loading && stats.length === 0 ? (
        Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-[#EEE7E1] bg-white p-4"
          />
        ))
      ) : (
        stats.map((stat) => (
          <div
            key={stat.title}
            className="group rounded-2xl border border-[#EEE7E1] bg-white p-5 shadow-[0_8px_24px_rgba(34,34,34,0.04)] transition hover:-translate-y-0.5 hover:border-[#E6CDBB] hover:shadow-[0_12px_30px_rgba(34,34,34,0.07)]"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                {stat.title}
              </p>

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
        ))
      )}
    </div>
  );
}