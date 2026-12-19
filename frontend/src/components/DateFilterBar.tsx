"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";

export interface DateRangeFilter {
  label: string;
  startDate?: string;
  endDate?: string;
}

type PresetMode = "today" | "yesterday" | "all" | "range";

function dayBounds(offsetDays: number): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays, 23, 59, 59, 999);
  return { start, end };
}

export function getTodayDateFilter(): DateRangeFilter {
  const { start, end } = dayBounds(0);
  return { label: "Today", startDate: start.toISOString(), endDate: end.toISOString() };
}

export function DateFilterBar({
  onChange,
}: {
  onChange: (filter: DateRangeFilter) => void;
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [mode, setMode] = useState<PresetMode>("today");
  const [fromDate, setFromDate] = useState<string>(todayStr);
  const [toDate, setToDate] = useState<string>(todayStr);

  const applyRange = (fromStr: string, toStr: string) => {
    if (!fromStr || !toStr) return;
    const effectiveTo = toStr < fromStr ? fromStr : toStr;
    if (toStr < fromStr) setToDate(effectiveTo);

    const [fy, fm, fd] = fromStr.split("-").map(Number);
    const [ty, tm, td] = effectiveTo.split("-").map(Number);
    const start = new Date(fy, fm - 1, fd, 0, 0, 0, 0);
    const end = new Date(ty, tm - 1, td, 23, 59, 59, 999);

    setMode("range");
    onChange({
      label: fromStr === effectiveTo ? fromStr : `${fromStr} to ${effectiveTo}`,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    });
  };

  const pillClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs font-medium tap-smooth ${
      active
        ? "bg-indigo-600 text-white shadow-sm"
        : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
    }`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-0.5">
          <Calendar className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>Filter:</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setMode("all");
            onChange({ label: "All Time" });
          }}
          className={pillClass(mode === "all")}
        >
          All
        </button>

        <button
          type="button"
          onClick={() => {
            setMode("today");
            onChange(getTodayDateFilter());
          }}
          className={pillClass(mode === "today")}
        >
          Today
        </button>

        <button
          type="button"
          onClick={() => {
            const { start, end } = dayBounds(-1);
            setMode("yesterday");
            onChange({
              label: "Yesterday",
              startDate: start.toISOString(),
              endDate: end.toISOString(),
            });
          }}
          className={pillClass(mode === "yesterday")}
        >
          Yesterday
        </button>
      </div>

      <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

      <div className="grid grid-cols-[auto_1fr] sm:flex sm:flex-wrap items-center gap-2 text-xs text-slate-600 w-full sm:w-auto">
        <span className="font-medium text-slate-500">From</span>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => {
            const val = e.target.value;
            setFromDate(val);
            applyRange(val, toDate);
          }}
          className={`w-full sm:w-auto min-w-0 border rounded-lg px-2.5 py-1.5 sm:py-1 text-xs text-slate-700 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
            mode === "range" ? "border-indigo-500 bg-indigo-50/40" : "border-slate-200 bg-slate-50 hover:border-slate-300"
          }`}
        />
        <span className="font-medium text-slate-500">To</span>
        <input
          type="date"
          value={toDate}
          onChange={(e) => {
            const val = e.target.value;
            setToDate(val);
            applyRange(fromDate, val);
          }}
          className={`w-full sm:w-auto min-w-0 border rounded-lg px-2.5 py-1.5 sm:py-1 text-xs text-slate-700 transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${
            mode === "range" ? "border-indigo-500 bg-indigo-50/40" : "border-slate-200 bg-slate-50 hover:border-slate-300"
          }`}
        />
      </div>
    </div>
  );
}
