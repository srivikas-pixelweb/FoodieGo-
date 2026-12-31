"use client";

import { useEffect, useState } from "react";
import {
  getCompletedOrdersByDay,
  type CompletedOrdersByDay,
} from "@/features/admin/services/admin.services";

const chart = {
  width: 700,
  height: 250,
  left: 48,
  right: 686,
  top: 18,
  bottom: 194,
};

const formatWeekday = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(
    new Date(year, month - 1, day)
  );
};

const formatDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  }).format(new Date(year, month - 1, day));
};

export default function OrdersOverview() {
  const [ordersByDay, setOrdersByDay] = useState<CompletedOrdersByDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getCompletedOrdersByDay()
      .then((data) => {
        if (active) setOrdersByDay(data);
      })
      .catch((chartError: unknown) => {
        console.error("Could not load completed orders chart:", chartError);
        if (active) setError("Could not load completed orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const maxCount = Math.max(1, ...ordersByDay.map(({ count }) => count));
  const plotHeight = chart.bottom - chart.top;
  const slotWidth = (chart.right - chart.left) / Math.max(ordersByDay.length, 1);
  const barWidth = Math.min(42, slotWidth * 0.55);
  const yTicks = [...new Set([0, Math.ceil(maxCount / 2), maxCount])];
  const totalCompleted = ordersByDay.reduce((sum, day) => sum + day.count, 0);

  return (
    <div className="rounded-2xl border border-[#EEE7E1] bg-white p-5 shadow-[0_8px_24px_rgba(34,34,34,0.04)] xl:col-span-2">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">
          Orders Overview
        </h2>

        <p className="text-xs text-gray-500">
          Daily completed orders over the past 7 days
        </p>
      </div>

      {loading ? (
        <div className="flex h-56 items-center justify-center" role="status">
          <p className="text-sm text-gray-500">Loading completed orders...</p>
        </div>
      ) : error ? (
        <div className="flex h-56 items-center justify-center">
          <p role="alert" className="text-sm text-red-700">{error}</p>
        </div>
      ) : (
        <>
          <div className="w-full overflow-x-auto">
            <svg
              className="h-56 min-w-[560px] w-full"
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              role="img"
              aria-label={`Completed orders in the past 7 days: ${ordersByDay
                .map(({ date, count }) => `${formatDate(date)}: ${count}`)
                .join(", ")}`}
            >
              {yTicks.map((tick) => {
                const y = chart.bottom - (tick / maxCount) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={chart.left}
                      x2={chart.right}
                      y1={y}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={chart.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-gray-500 text-[11px]"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {ordersByDay.map(({ date, count }, index) => {
                const x = chart.left + slotWidth * (index + 0.5);
                const barHeight = (count / maxCount) * plotHeight;
                return (
                  <g key={date}>
                    <title>
                      {formatDate(date)}: {count} completed{" "}
                      {count === 1 ? "order" : "orders"}
                    </title>
                    <rect
                      x={x - barWidth / 2}
                      y={chart.bottom - barHeight}
                      width={barWidth}
                      height={Math.max(barHeight, 2)}
                      rx="6"
                      fill="#E85D00"
                    />
                    <text
                      x={x}
                      y={chart.height - 22}
                      textAnchor="middle"
                      className="fill-gray-600 text-[11px] font-medium"
                    >
                      {formatWeekday(date)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
            <span className="text-gray-500">Last 7 days</span>
            <span className="font-semibold text-orange-700">
              {totalCompleted.toLocaleString("en-IN")} completed
            </span>
          </div>
        </>
      )}
    </div>
  );
}