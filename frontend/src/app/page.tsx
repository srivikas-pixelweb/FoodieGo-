"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const redirectTimer = window.setTimeout(
      () => router.replace("/dashboard"),
      prefersReducedMotion ? 1000 : 6500
    );

    const introAudio = new Audio("/sounds/nouveau-jingle-netflix.mp3");
    introAudio.preload = "auto";
    introAudio.volume = 0.75;

    const reportPlaybackError = (error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Could not play the splash sound:", error);
    };

    const startAfterGesture = () => {
      window.removeEventListener("pointerdown", startAfterGesture);
      window.removeEventListener("keydown", startAfterGesture);
      void introAudio.play().catch(reportPlaybackError);
    };

    void introAudio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        window.addEventListener("pointerdown", startAfterGesture, {
          once: true,
        });
        window.addEventListener("keydown", startAfterGesture, { once: true });
        return;
      }

      reportPlaybackError(error);
    });

    return () => {
      window.clearTimeout(redirectTimer);
      window.removeEventListener("pointerdown", startAfterGesture);
      window.removeEventListener("keydown", startAfterGesture);
      introAudio.pause();
    };
  }, [router]);

  return (
    <main className="foodiego-intro relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF8F3] px-6 text-[#24211F]">
      <div className="foodiego-intro-glow foodiego-intro-glow-left" />
      <div className="foodiego-intro-glow foodiego-intro-glow-right" />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="foodiego-mark-wrap">
          <div className="foodiego-mark">
            <img
              src="/images/foodiego-delivery-rider.png"
              alt="FoodieGo delivery rider"
              className="h-[116px] w-[116px] object-contain"
            />
          </div>
          <span className="foodiego-orbit foodiego-orbit-one" />
          <span className="foodiego-orbit foodiego-orbit-two" />
        </div>

        <p className="foodiego-eyebrow mt-9 text-xs font-black uppercase tracking-[0.3em] text-[#A04100]">
          Good food is on its way
        </p>
        <h1 className="foodiego-title mt-3 text-5xl font-black tracking-[-0.06em] sm:text-7xl">
          Foodie<span className="text-[#E85D00]">Go</span>
        </h1>
        <p className="foodiego-subtitle mt-4 max-w-sm text-base leading-7 text-[#746C65] sm:text-lg">
          Your neighborhood favorites, delivered fresh to your door.
        </p>

        <div className="foodiego-loader mt-10" aria-hidden="true">
          <span />
        </div>
        <p className="foodiego-loading mt-3 text-xs font-semibold tracking-wide text-[#918980]">
          Getting things delicious…
        </p>

        <div className="foodiego-skip mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => router.replace("/dashboard")}
            className="inline-flex items-center gap-2 rounded-full bg-[#24211F] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#A04100] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D00] focus-visible:ring-offset-2"
          >
            Continue to FoodieGo <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <span className="foodiego-spark foodiego-spark-one" aria-hidden="true">✦</span>
      <span className="foodiego-spark foodiego-spark-two" aria-hidden="true">✧</span>
      <span className="foodiego-spark foodiego-spark-three" aria-hidden="true">✦</span>
      <span className="foodiego-food-icon foodiego-food-one" aria-hidden="true">🍕</span>
      <span className="foodiego-food-icon foodiego-food-two" aria-hidden="true">🍔</span>
      <span className="foodiego-food-icon foodiego-food-three" aria-hidden="true">🍩</span>
      <span className="foodiego-food-icon foodiego-food-four" aria-hidden="true">🍟</span>
      <span className="foodiego-food-icon foodiego-food-five" aria-hidden="true">🍓</span>
      <span className="foodiego-food-icon foodiego-food-six" aria-hidden="true">🌮</span>
      <span className="foodiego-food-icon foodiego-food-seven" aria-hidden="true">🍜</span>
      <span className="foodiego-food-icon foodiego-food-eight" aria-hidden="true">🍦</span>
      <span className="foodiego-food-icon foodiego-food-nine" aria-hidden="true">🥑</span>
    </main>
  );
}
