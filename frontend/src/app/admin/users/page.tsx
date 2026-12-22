
"use client";

import { useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  registrationDate: string;
  status: "Active" | "Inactive";
};

type FilterType = "All" | "Active" | "Inactive";

const initialUsers: User[] = [
  {
    id: 1,
    name: "Maya Lin",
    email: "maya.lin@example.com",
    phone: "+1 (415) 555-0148",
    registrationDate: "Jan 14, 2026",
    status: "Active",
  },
  {
    id: 2,
    name: "Liam Chen",
    email: "liam.chen@example.com",
    phone: "+1 (415) 555-0194",
    registrationDate: "Feb 02, 2026",
    status: "Active",
  },
  {
    id: 3,
    name: "Sofia Alvarez",
    email: "sofia.a@example.com",
    phone: "+1 (415) 555-0122",
    registrationDate: "Mar 19, 2026",
    status: "Active",
  },
  {
    id: 4,
    name: "Noah Patel",
    email: "noah.patel@example.com",
    phone: "+1 (415) 555-0177",
    registrationDate: "Apr 08, 2026",
    status: "Inactive",
  },
  {
    id: 5,
    name: "Elena Kim",
    email: "elena.kim@example.com",
    phone: "+1 (415) 555-0163",
    registrationDate: "May 21, 2026",
    status: "Active",
  },
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const activeCount = users.filter(
    (user) => user.status === "Active"
  ).length;

  const inactiveCount = users.filter(
    (user) => user.status === "Inactive"
  ).length;

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesFilter =
        activeFilter === "All" || user.status === activeFilter;

      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.phone.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [users, activeFilter, search]);

  const toggleStatus = (id: number) => {
    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === id
          ? {
              ...user,
              status:
                user.status === "Active" ? "Inactive" : "Active",
            }
          : user
      )
    );
  };

  const exportUsers = () => {
    const headers = [
      "User Name",
      "Email",
      "Phone",
      "Registration Date",
      "Account Status",
    ];

    const rows = filteredUsers.map((user) => [
      user.name,
      user.email,
      user.phone,
      user.registrationDate,
      user.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${value.replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "users.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const filters: { label: FilterType; count: number }[] = [
    { label: "All", count: users.length },
    { label: "Active", count: activeCount },
    { label: "Inactive", count: inactiveCount },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Users Management
            </h1>

            <p className="text-sm text-gray-500">
              Search registered customers, inspect account details, and
              manage active status.
            </p>
          </div>

          <button
            onClick={exportUsers}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-gray-50"
          >
            <span>⇩</span>
            Export Users
          </button>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.label}
                onClick={() => setActiveFilter(filter.label)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  activeFilter === filter.label
                    ? "border-orange-100 bg-orange-50 text-orange-800"
                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 sm:w-[270px]">
            <span className="text-lg text-gray-500">⌕</span>

            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">

              <thead>
                <tr className="border-b border-gray-200 bg-[#fafafa]">
                  <th className="px-4 py-4 text-xs font-semibold text-gray-600">
                    User Name
                  </th>

                  <th className="px-4 py-4 text-xs font-semibold text-gray-600">
                    Email
                  </th>

                  <th className="px-4 py-4 text-xs font-semibold text-gray-600">
                    Phone
                  </th>

                  <th className="px-4 py-4 text-xs font-semibold text-gray-600">
                    Registration Date
                  </th>

                  <th className="px-4 py-4 text-xs font-semibold text-gray-600">
                    Account Status
                  </th>

                  <th className="px-4 py-4 text-right text-xs font-semibold text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-200 transition hover:bg-gray-50 last:border-0"
                    >
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-gray-900">
                        {user.name}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {user.email}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {user.phone}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600">
                        {user.registrationDate}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            user.status === "Active"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center justify-end gap-2 text-xs font-semibold">

                          <button
                            onClick={() => setSelectedUser(user)}
                            className="text-amber-800 hover:underline"
                          >
                            View
                          </button>

                          <button
                            onClick={() => toggleStatus(user.id)}
                            className={`hover:underline ${
                              user.status === "Active"
                                ? "text-red-700"
                                : "text-green-700"
                            }`}
                          >
                            {user.status === "Active"
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-gray-500"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </div>

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  User Details
                </h2>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-xl text-gray-500 hover:text-gray-900"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-gray-500">User Name</p>
                  <p className="font-semibold text-gray-900">
                    {selectedUser.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="font-semibold text-gray-900">
                    {selectedUser.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-semibold text-gray-900">
                    {selectedUser.phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Registration Date
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedUser.registrationDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Account Status</p>
                  <p className="font-semibold text-gray-900">
                    {selectedUser.status}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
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



