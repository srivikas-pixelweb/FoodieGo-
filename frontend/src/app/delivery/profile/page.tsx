"use client";

import { FormEvent, useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import {
  getDeliveryProfile,
  updateDeliveryAvailability,
  updateDeliveryProfile,
  type DeliveryProfile,
} from "@/services/delivery.service";
import { notifyDataChange, usePolling } from "@/hooks/usePolling";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
};

const emptyForm: ProfileForm = {
  name: "",
  email: "",
  phone: "",
  vehicleType: "",
  vehicleNumber: "",
};

export default function DeliveryProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<DeliveryProfile | null>(null);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingAvailability, setChangingAvailability] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const formDirtyRef = useRef(false);

  const loadProfile = useCallback(async () => {
      const token = sessionStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const result = await getDeliveryProfile(token);
        setProfile(result);
        if (!formDirtyRef.current) {
          setForm({
            name: result.name,
            email: result.email,
            phone: result.phone,
            vehicleType: result.vehicleType ?? "",
            vehicleNumber: result.vehicleNumber ?? "",
          });
        }
      } catch (requestError: unknown) {
        if (
          isAxiosError(requestError) &&
          requestError.response?.status === 401
        ) {
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        setError(
            isAxiosError<{ message?: string }>(requestError)
              ? requestError.response?.data?.message ||
                  "Could not load your profile."
              : "Could not load your profile."
        );
      } finally {
        setLoading(false);
      }
  }, [router]);

  usePolling(loadProfile, 10000);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = sessionStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const updatedProfile = await updateDeliveryProfile(token, {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        vehicleType: form.vehicleType.trim() || null,
        vehicleNumber: form.vehicleNumber.trim() || null,
      });

      setProfile(updatedProfile);
      setForm({
        name: updatedProfile.name,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        vehicleType: updatedProfile.vehicleType ?? "",
        vehicleNumber: updatedProfile.vehicleNumber ?? "",
      });
      formDirtyRef.current = false;
      notifyDataChange();
      setMessage("Profile details saved.");
    } catch (requestError: unknown) {
      if (
        isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not save your profile."
          : "Could not save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAvailabilityChange = async () => {
    if (!profile) return;

    const token = sessionStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const nextAvailability =
      profile.availabilityStatus === "online" ? "offline" : "online";

    setChangingAvailability(true);
    setError(null);
    setMessage(null);

    try {
      const availabilityStatus = await updateDeliveryAvailability(
        token,
        nextAvailability
      );
      setProfile({ ...profile, availabilityStatus });
      notifyDataChange();
      setMessage(
        `You are now ${availabilityStatus === "online" ? "online" : "offline"}.`
      );
    } catch (requestError: unknown) {
      if (
        isAxiosError(requestError) &&
        requestError.response?.status === 401
      ) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        router.replace("/login");
        return;
      }

      setError(
        isAxiosError<{ message?: string }>(requestError)
          ? requestError.response?.data?.message ||
              "Could not update your availability."
          : "Could not update your availability."
      );
    } finally {
      setChangingAvailability(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
        Loading your profile…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your contact details, vehicle, and delivery availability.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800"
        >
          {message}
        </p>
      )}

      {!profile ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
          {error || "Your delivery partner profile could not be found."}
        </div>
      ) : (
        <div className="space-y-5">
          <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Delivery availability
              </p>
              <p className="mt-1 text-sm text-gray-500">
                You must be online to receive available orders.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  profile.availabilityStatus === "online"
                    ? "bg-green-100 text-green-800"
                    : profile.availabilityStatus === "busy"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-gray-100 text-gray-700"
                }`}
              >
                {profile.availabilityStatus}
              </span>
              <button
                type="button"
                onClick={() => void handleAvailabilityChange()}
                disabled={changingAvailability}
                className="rounded-lg border border-amber-800 px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {changingAvailability
                  ? "Updating…"
                  : profile.availabilityStatus === "online"
                    ? "Go offline"
                    : "Go online"}
              </button>
            </div>
          </section>

          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Personal details
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Keep your account information up to date.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">
                Full name
                <input
                  required
                  minLength={3}
                  value={form.name}
                  onChange={(event) => {
                    formDirtyRef.current = true;
                    setForm({ ...form, name: event.target.value });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) => {
                    formDirtyRef.current = true;
                    setForm({ ...form, email: event.target.value });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Phone
                <input
                  required
                  type="tel"
                  minLength={10}
                  value={form.phone}
                  onChange={(event) => {
                    formDirtyRef.current = true;
                    setForm({ ...form, phone: event.target.value });
                  }}
                  className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </label>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <h2 className="text-base font-bold text-gray-900">
                Vehicle details
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-700">
                  Vehicle type
                  <input
                    maxLength={50}
                    value={form.vehicleType}
                    onChange={(event) => {
                      formDirtyRef.current = true;
                      setForm({ ...form, vehicleType: event.target.value });
                    }}
                    placeholder="e.g. Bicycle, Scooter"
                    className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                  />
                </label>

                <label className="block text-sm font-medium text-gray-700">
                  Vehicle number
                  <input
                    maxLength={50}
                    value={form.vehicleNumber}
                    onChange={(event) => {
                      formDirtyRef.current = true;
                      setForm({ ...form, vehicleNumber: event.target.value });
                    }}
                    placeholder="Optional"
                    className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
