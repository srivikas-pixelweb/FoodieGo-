export default function Loading() {
  return (
    <main
      className="foodiego-route-loading flex items-center justify-center px-6"
      role="status"
      aria-live="polite"
      aria-label="Loading FoodieGo"
    >
      <div className="foodiego-route-loader" aria-hidden="true" />
    </main>
  );
}
