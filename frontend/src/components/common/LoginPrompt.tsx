"use client";

import Link from "next/link";
import { LogIn } from "lucide-react";

export default function LoginPrompt({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex items-center gap-2 text-sm font-medium text-[#5A5552]">
        <LogIn size={18} className="shrink-0 text-[#A04100]" aria-hidden="true" />
        {message}
      </p>
      <Link
        href="/login"
        className="inline-flex w-fit items-center justify-center rounded-lg bg-[#9E3E00] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#873500]"
      >
        Login first
      </Link>
    </div>
  );
}
