export default function PendingApprovals() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          Pending Approvals
        </h2>
      </div>

      <div className="flex h-32 items-center justify-center">
        <p className="text-xs text-gray-400">
          Approval API not connected yet
        </p>
      </div>
    </div>
  );
}