export default function PendingApprovals() {
  return (
    <div className="rounded-2xl border border-[#EEE7E1] bg-white p-5 shadow-[0_8px_24px_rgba(34,34,34,0.04)]">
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