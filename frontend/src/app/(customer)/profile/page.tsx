"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, MapPin, UserRound } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/api";
import { getCustomerOrders } from "@/services/order.service";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface Order {
  id: number | string;
  restaurantName: string;
  orderNumber: string;
  createdAt: string;
  total: number;
}

interface ProfileResponse {
  success: boolean;
  data: UserProfile;
  message?: string;
}

interface Address {
  id: string;
  addressLine: string;
  city: string;
  pincode: string;
  latitude: number | string | null;
  longitude: number | string | null;
}

interface AddressResponse {
  success: boolean;
  data: Address;
  message?: string;
}

interface AddressFormData {
  addressLine: string;
  city: string;
  pincode: string;
  latitude: string;
  longitude: string;
}

const emptyAddressForm: AddressFormData = {
  addressLine: "",
  city: "",
  pincode: "",
  latitude: "",
  longitude: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
  const [profileError, setProfileError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<Address | null>(null);
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressesError, setAddressesError] = useState<string | null>(null);
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressForm, setAddressForm] =
    useState<AddressFormData>(emptyAddressForm);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressFormError, setAddressFormError] = useState<string | null>(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const token = sessionStorage.getItem("token");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as UserProfile;
        setProfile(user);
        setFormData({
          name: user.name ?? "",
          email: user.email ?? "",
          phone: user.phone ?? "",
        });
      } catch {
        setProfileError("Could not read your saved profile. Please sign in again.");
      }
    } else {
      setProfileError("Sign in to view your profile.");
    }

    if (!token) {
      setOrdersLoading(false);
      setAddressLoading(false);
      return;
    }

    const loadOrders = async () => {
      try {
        const customerOrders = await getCustomerOrders();
        setOrders(
          customerOrders.map((order) => ({
            id: order.id,
            restaurantName: order.restaurant_name,
            orderNumber: order.id.slice(0, 8),
            createdAt: order.created_at,
            total: Number(order.total_amount),
          }))
        );
      } catch (error: unknown) {
        setOrdersError(
          error instanceof Error
            ? `Could not load orders: ${error.message}`
            : "Could not load orders. Please try again."
        );
      } finally {
        setOrdersLoading(false);
      }
    };

    void loadOrders();

    const loadCurrentAddress = async () => {
      try {
        const response = await api.get<{
          success: boolean;
          data: Address | null;
        }>("/addresses/current", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const address = response.data.data;
        setCurrentAddress(address);
        if (address) {
          setAddressForm({
            addressLine: address.addressLine,
            city: address.city,
            pincode: address.pincode,
            latitude:
              address.latitude === null ? "" : String(address.latitude),
            longitude:
              address.longitude === null ? "" : String(address.longitude),
          });
        }
      } catch (error: unknown) {
        setAddressesError(
          isAxiosError<{ message?: string }>(error)
            ? error.response?.data?.message ||
                "Could not load your current address."
            : "Could not load your current address."
        );
      } finally {
        setAddressLoading(false);
      }
    };

    void loadCurrentAddress();
  }, []);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    setSavingProfile(true);
    setProfileError(null);
    setSaveMessage(null);

    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setProfileError("Your session has expired. Please sign in again.");
        return;
      }

      const response = await api.put<ProfileResponse>(
        "/auth/profile",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      sessionStorage.setItem("user", JSON.stringify(response.data.data));
      setProfile(response.data.data);
      setFormData({
        name: response.data.data.name,
        email: response.data.data.email,
        phone: response.data.data.phone,
      });
      setSaveMessage("Profile details saved.");
    } catch (error: unknown) {
      if (isAxiosError<{ message?: string }>(error)) {
        setProfileError(
          error.response?.data?.message ||
            "Could not save your profile. Please try again."
        );
      } else {
        setProfileError("Could not save your profile. Please try again.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const startAddAddress = () => {
    setAddressForm(
      currentAddress
        ? {
            addressLine: currentAddress.addressLine,
            city: currentAddress.city,
            pincode: currentAddress.pincode,
            latitude:
              currentAddress.latitude === null
                ? ""
                : String(currentAddress.latitude),
            longitude:
              currentAddress.longitude === null
                ? ""
                : String(currentAddress.longitude),
          }
        : emptyAddressForm
    );
    setAddressFormError(null);
    setAddressFormOpen(true);
  };

  const handleSaveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddressSaving(true);
    setAddressFormError(null);

    try {
      const token = sessionStorage.getItem("token");

      if (!token) {
        setAddressFormError("Your session has expired. Please sign in again.");
        return;
      }

      const payload = {
        addressLine: addressForm.addressLine.trim(),
        city: addressForm.city.trim(),
        pincode: addressForm.pincode.trim(),
        latitude: addressForm.latitude.trim()
          ? Number(addressForm.latitude)
          : null,
        longitude: addressForm.longitude.trim()
          ? Number(addressForm.longitude)
          : null,
      };
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await api.put<AddressResponse>(
        "/addresses/current",
        payload,
        config
      );
      const savedAddress = response.data.data;

      setCurrentAddress(savedAddress);
      setAddressFormOpen(false);
    } catch (error: unknown) {
      setAddressFormError(
        isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message ||
              "Could not save this address. Please try again."
          : "Could not save this address. Please try again."
      );
    } finally {
      setAddressSaving(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    window.location.assign("/login");
  };

  const initials = profile?.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-[70vh] bg-[#F8F7F6] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-7xl space-y-5">
        <section className="flex flex-col gap-5 rounded-[20px] border border-[#EAE6E3] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#FF6B00] bg-[#FFEDE6] text-lg font-bold text-[#873500]">
              {initials || <UserRound size={28} aria-hidden="true" />}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold text-[#222222]">
                {profile?.name || "Your profile"}
              </h1>
              <p className="mt-1 break-words text-sm text-[#5A5552]">
                {[profile?.email, profile?.phone].filter(Boolean).join(" · ") ||
                  "Your account details"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#FFE1DE] px-4 py-2.5 text-sm font-semibold text-[#A32116] transition-colors hover:bg-[#FFD3CE] sm:self-auto"
          >
            <LogOut size={16} aria-hidden="true" />
            Logout
          </button>
        </section>

        {profileError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {profileError}{" "}
            {!profile && (
              <Link href="/login" className="font-semibold underline">
                Go to login
              </Link>
            )}
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <section className="rounded-[20px] border border-[#EAE6E3] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-[#222222]">Edit Profile</h2>
            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-semibold text-[#222222]"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  required
                  minLength={3}
                  value={formData.name}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }));
                    setSaveMessage(null);
                  }}
                  className="h-11 w-full rounded-xl border border-[#E5E2DF] px-3.5 text-sm text-[#222222] outline-none transition focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-xs font-semibold text-[#222222]"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      email: event.target.value,
                    }));
                    setSaveMessage(null);
                  }}
                  className="h-11 w-full rounded-xl border border-[#E5E2DF] px-3.5 text-sm text-[#222222] outline-none transition focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-xs font-semibold text-[#222222]"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      phone: event.target.value,
                    }));
                    setSaveMessage(null);
                  }}
                  className="h-11 w-full rounded-xl border border-[#E5E2DF] px-3.5 text-sm text-[#222222] outline-none transition focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                />
              </div>
              {saveMessage && (
                <p role="status" className="text-sm text-green-700">
                  {saveMessage}
                </p>
              )}
              <button
                type="submit"
                disabled={!profile || savingProfile}
                className="rounded-xl bg-[#9E3E00] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#873500] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </section>

          <div className="space-y-5">
            <section className="rounded-[20px] border border-[#EAE6E3] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#222222]">
                  Current Address
                </h2>
                <button
                  type="button"
                  onClick={startAddAddress}
                  disabled={addressLoading || Boolean(addressesError)}
                  className="rounded-lg bg-[#9E3E00] px-3 py-2 text-xs font-semibold text-white hover:bg-[#873500] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {currentAddress ? "Change address" : "Add address"}
                </button>
              </div>

              {addressLoading ? (
                <p className="mt-4 text-sm text-[#78716C]">
                  Loading current address...
                </p>
              ) : addressesError ? (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {addressesError}
                </p>
              ) : currentAddress ? (
                <div className="mt-4 flex min-h-20 items-start gap-3 rounded-xl border border-[#EAE6E3] bg-[#FAF9F8] px-4 py-4">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0 text-[#A04100]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-[#222222]">
                      {currentAddress.addressLine}
                    </p>
                    <p className="mt-1 text-xs text-[#78716C]">
                      {currentAddress.city}, {currentAddress.pincode}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex min-h-20 items-center gap-3 rounded-xl border border-dashed border-[#DCD7D2] bg-[#FAF9F8] px-4 py-4 text-sm text-[#78716C]">
                  <MapPin size={18} aria-hidden="true" />
                  <p>No address added yet.</p>
                </div>
              )}

              {addressFormOpen && (
                <form
                  onSubmit={handleSaveAddress}
                  className="mt-5 space-y-3 border-t border-[#EAE6E3] pt-5"
                >
                  <h3 className="text-sm font-bold text-[#222222]">
                    {currentAddress ? "Change address" : "Add address"}
                  </h3>
                  <div>
                    <label
                      htmlFor="address-line"
                      className="mb-1 block text-xs font-semibold text-[#222222]"
                    >
                      Address
                    </label>
                    <input
                      id="address-line"
                      required
                      maxLength={500}
                      value={addressForm.addressLine}
                      onChange={(event) =>
                        setAddressForm((previous) => ({
                          ...previous,
                          addressLine: event.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-lg border border-[#E5E2DF] px-3 text-sm outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="address-city"
                        className="mb-1 block text-xs font-semibold text-[#222222]"
                      >
                        City
                      </label>
                      <input
                        id="address-city"
                        required
                        maxLength={100}
                        value={addressForm.city}
                        onChange={(event) =>
                          setAddressForm((previous) => ({
                            ...previous,
                            city: event.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E2DF] px-3 text-sm outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="address-pincode"
                        className="mb-1 block text-xs font-semibold text-[#222222]"
                      >
                        Pincode
                      </label>
                      <input
                        id="address-pincode"
                        required
                        maxLength={10}
                        value={addressForm.pincode}
                        onChange={(event) =>
                          setAddressForm((previous) => ({
                            ...previous,
                            pincode: event.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E2DF] px-3 text-sm outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="address-latitude"
                        className="mb-1 block text-xs font-semibold text-[#222222]"
                      >
                        Latitude (optional)
                      </label>
                      <input
                        id="address-latitude"
                        type="number"
                        step="any"
                        min="-90"
                        max="90"
                        value={addressForm.latitude}
                        onChange={(event) =>
                          setAddressForm((previous) => ({
                            ...previous,
                            latitude: event.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E2DF] px-3 text-sm outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="address-longitude"
                        className="mb-1 block text-xs font-semibold text-[#222222]"
                      >
                        Longitude (optional)
                      </label>
                      <input
                        id="address-longitude"
                        type="number"
                        step="any"
                        min="-180"
                        max="180"
                        value={addressForm.longitude}
                        onChange={(event) =>
                          setAddressForm((previous) => ({
                            ...previous,
                            longitude: event.target.value,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-[#E5E2DF] px-3 text-sm outline-none focus:border-[#A04100] focus:ring-2 focus:ring-[#A04100]/15"
                      />
                    </div>
                  </div>
                  {addressFormError && (
                    <p role="alert" className="text-sm text-red-700">
                      {addressFormError}
                    </p>
                  )}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAddressFormOpen(false);
                        setAddressFormError(null);
                      }}
                      className="rounded-lg border border-[#E5E2DF] px-3 py-2 text-xs font-semibold text-[#5A5552] hover:bg-[#F2F0EE]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={addressSaving}
                      className="rounded-lg bg-[#9E3E00] px-3 py-2 text-xs font-semibold text-white hover:bg-[#873500] disabled:opacity-60"
                    >
                      {addressSaving
                        ? "Saving..."
                        : currentAddress
                          ? "Save address"
                          : "Add address"}
                    </button>
                  </div>
                </form>
              )}
            </section>

            <section className="rounded-[20px] border border-[#EAE6E3] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#222222]">
                  Recent Orders
                </h2>
                <Link
                  href="/orders"
                  className="text-xs font-semibold text-[#A04100] hover:underline"
                >
                  View all
                </Link>
              </div>

              {ordersLoading ? (
                <p className="mt-5 text-sm text-[#78716C]">
                  Loading your orders...
                </p>
              ) : ordersError ? (
                <p role="alert" className="mt-5 text-sm text-red-700">
                  {ordersError}
                </p>
              ) : orders.length === 0 ? (
                <p className="mt-5 rounded-xl bg-[#FAF9F8] px-4 py-6 text-center text-sm text-[#78716C]">
                  No orders yet. Your recent orders will appear here.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#EAE6E3]">
                  {orders.slice(0, 3).map((order) => (
                    <li
                      key={order.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#222222]">
                          {order.restaurantName}
                        </p>
                        <p className="mt-1 text-xs text-[#78716C]">
                          #{order.orderNumber} ·{" "}
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-[#222222]">
                        {new Intl.NumberFormat("en-IN", {
                          style: "currency",
                          currency: "INR",
                        }).format(order.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-logout-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="profile-logout-title"
              className="text-lg font-bold text-[#222222]"
            >
              Log out?
            </h2>
            <p className="mt-2 text-sm text-[#5A5552]">
              Are you sure you want to log out of your account?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-lg border border-[#E5E2DF] px-4 py-2 text-sm font-semibold text-[#5A5552] hover:bg-[#F2F0EE]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-[#9E3E00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#873500]"
              >
                Log out
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
