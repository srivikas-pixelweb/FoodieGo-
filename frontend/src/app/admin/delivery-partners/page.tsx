
"use client";

import { useCallback, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import {
  getAllDeliveryPartners,
  updateDeliveryPartnerAvailability,
  type AdminDeliveryPartner as DeliveryPartner,
} from "@/features/admin/services/admin.services";
import { notifyDataChange, usePolling } from "@/hooks/usePolling";

type AvailabilityStatus = DeliveryPartner["availability"];
type FilterType = "All" | AvailabilityStatus;

const availabilityStyles: Record<AvailabilityStatus, string> = {
  online: "bg-green-100 text-green-800",
  offline: "bg-gray-100 text-gray-700",
  busy: "bg-yellow-100 text-yellow-800",
};

const formatStatus = (status: AvailabilityStatus) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const isAvailabilityStatus = (value: string): value is AvailabilityStatus =>
  value === "online" || value === "offline" || value === "busy";

const getErrorMessage = (error: unknown, fallback: string) => {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
};

export default function DeliveryPartnersPage() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedPartner, setSelectedPartner] =
    useState<DeliveryPartner | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingPartnerId, setUpdatingPartnerId] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const loadPartners = useCallback(async () => {
      try {
        const data = await getAllDeliveryPartners();
        setPartners(data);
      } catch (requestError: unknown) {
        console.error("Failed to load delivery partners:", requestError);
        setError(
            getErrorMessage(
              requestError,
              "Unable to load delivery partners. Please try again."
            )
        );
      } finally {
        setLoading(false);
      }
  }, []);

  usePolling(loadPartners, 10000);

  const counts = {
    All: partners.length,
    online: partners.filter((p) => p.availability === "online").length,
    offline: partners.filter((p) => p.availability === "offline").length,
    busy: partners.filter((p) => p.availability === "busy").length,
  };

  const filters: { label: string; value: FilterType }[] = [
    { label: "All", value: "All" },
    { label: "Online", value: "online" },
    { label: "Offline", value: "offline" },
    { label: "Busy", value: "busy" },
  ];

  const filteredPartners = useMemo(() => {
    return partners.filter((partner) => {
      const matchesFilter =
        filter === "All" || partner.availability === filter;

      const matchesSearch =
        partner.name.toLowerCase().includes(search.toLowerCase()) ||
        partner.email.toLowerCase().includes(search.toLowerCase()) ||
        partner.phone.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [partners, filter, search]);

  const updateAvailability = async (
    id: string,
    availability: AvailabilityStatus
  ) => {
    setUpdatingPartnerId(id);
    setError(null);

    try {
      await updateDeliveryPartnerAvailability(id, availability);

      setPartners((previous) =>
        previous.map((partner) =>
          partner.id === id ? { ...partner, availability } : partner
        )
      );
      setSelectedPartner((previous) =>
        previous?.id === id ? { ...previous, availability } : previous
      );
      notifyDataChange();
    } catch (requestError: unknown) {
      console.error(
        "Failed to update delivery partner availability:",
        requestError
      );
      setError(
        getErrorMessage(
          requestError,
          "Unable to update delivery partner availability."
        )
      );
    } finally {
      setUpdatingPartnerId(null);
    }
  };

  const exportPartners = () => {
    const headers = [
      "Partner Name",
      "Phone",
      "Email",
      "Vehicle Type",
      "Vehicle Number",
      "Availability",
    ];

    const rows = filteredPartners.map((partner) => [
      partner.name,
      partner.phone,
      partner.email,
      partner.vehicleType ?? "",
      partner.vehicleNumber ?? "",
      partner.availability,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "delivery-partners.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
              Partner directory
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Delivery Partners Management
            </h1>

            <p className="mt-1 text-sm text-white/75">
              Manage delivery partner information and monitor availability.
            </p>
          </div>

          <button
            onClick={exportPartners}
            disabled={loading || filteredPartners.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50"
          >
            <span>⇩</span>
            Export Partners
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  filter === item.value
                    ? "border-orange-100 bg-orange-50 text-orange-800"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.label} ({counts[item.value]})
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 lg:w-[270px]">
            <span className="text-lg text-gray-500">⌕</span>

            <input
              type="text"
              placeholder="Search partner, phone, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Delivery Partners Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">

              <thead>
                <tr className="border-b border-gray-200 bg-[#fafafa]">
                  {[
                    "Partner Name",
                    "Phone",
                    "Email",
                    "Vehicle Type",
                    "Vehicle Number",
                    "Availability",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`px-4 py-4 text-xs font-semibold text-gray-600 ${
                        heading === "Actions" ? "text-right" : ""
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      Loading delivery partners…
                    </td>
                  </tr>
                ) : filteredPartners.length > 0 ? (
                  filteredPartners.map((partner) => (
                    <tr
                      key={partner.id}
                      className="border-b border-gray-200 last:border-0 hover:bg-gray-50"
                    >
                      {/* Partner Name */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-800">
                            {partner.name
                              .split(" ")
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>

                          <span className="text-xs font-semibold text-gray-900">
                            {partner.name}
                          </span>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {partner.phone}
                      </td>

                      {/* Email */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {partner.email}
                      </td>

                      {/* Vehicle Type */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-700">
                        {partner.vehicleType || "—"}
                      </td>

                      {/* Vehicle Number */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-700">
                        {partner.vehicleNumber || "—"}
                      </td>

                      {/* Availability */}
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${availabilityStyles[partner.availability]}`}
                        >
                          {formatStatus(partner.availability)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center justify-end gap-3 text-xs font-semibold">
                          <button
                            onClick={() => setSelectedPartner(partner)}
                            className="text-amber-800 hover:underline"
                          >
                            View
                          </button>

                          <select
                            aria-label={`Change availability for ${partner.name}`}
                            value={partner.availability}
                            onChange={(e) => {
                              if (isAvailabilityStatus(e.target.value)) {
                                void updateAvailability(
                                  partner.id,
                                  e.target.value
                                );
                              }
                            }}
                            disabled={updatingPartnerId === partner.id}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-400"
                          >
                            <option value="online">Online</option>
                            <option value="offline">Offline</option>
                            <option value="busy">Busy</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      No delivery partners found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partner Details Modal */}
        {selectedPartner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  Delivery Partner Details
                </h2>

                <button
                  onClick={() => setSelectedPartner(null)}
                  className="text-xl text-gray-500 hover:text-black"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Partner Name</p>
                  <p className="font-semibold text-gray-900">
                    {selectedPartner.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-semibold text-gray-900">
                    {selectedPartner.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-semibold text-gray-900">
                    {selectedPartner.phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Vehicle Type</p>
                  <p className="font-semibold text-gray-900">
                    {selectedPartner.vehicleType || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Vehicle Number</p>
                  <p className="font-semibold text-gray-900">
                    {selectedPartner.vehicleNumber || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Availability</p>
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${availabilityStyles[selectedPartner.availability]}`}
                  >
                    {formatStatus(selectedPartner.availability)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedPartner(null)}
                className="mt-6 w-full rounded-lg bg-gray-900 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
