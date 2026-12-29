"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LogIn, X } from "lucide-react";

type LoginPromptProps =
  | { message: string; presentation?: "inline" }
  | { message: string; presentation: "modal"; onClose: () => void };

export default function LoginPrompt(props: LoginPromptProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isModal = props.presentation === "modal";
  const onClose = isModal ? props.onClose : undefined;

  useEffect(() => {
    if (!isModal || !onClose) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [isModal, onClose]);

  if (props.presentation === "modal") {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-transparent px-4 py-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) props.onClose();
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-prompt-title"
          className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-800">
              <LogIn size={23} aria-hidden="true" />
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={props.onClose}
              aria-label="Close login prompt"
              className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <h2
            id="login-prompt-title"
            className="mt-5 text-xl font-bold tracking-tight text-gray-900"
          >
            Sign in to continue
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">{props.message}</p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={props.onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Keep browsing
            </button>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#9E3E00] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#873500]"
            >
              Log in
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="flex items-center gap-2 text-sm font-medium text-[#5A5552]">
        <LogIn size={18} className="shrink-0 text-[#A04100]" aria-hidden="true" />
        {props.message}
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
