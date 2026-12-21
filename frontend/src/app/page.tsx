export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50 px-6 text-center">
      <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-orange-700 uppercase">
        Fresh food, delivered
      </p>
      <h1 className="text-5xl font-bold tracking-tight text-stone-900 sm:text-7xl">FoodieGo</h1>
      <p className="mt-5 max-w-lg text-lg leading-8 text-stone-600">
        Your next favorite meal is a few clicks away.
      </p>
      <a
        className="mt-8 rounded-full bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
        href="/restaurants"
      >
        Explore restaurants
      </a>
    </main>
  );
}
