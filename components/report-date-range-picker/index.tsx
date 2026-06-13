"use client";

import DatePicker from "react-multi-date-picker";
import { CalendarDays, X } from "lucide-react";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

type Props = {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
};

function toISODate(value: any): string {
  if (!value) return "";

  if (typeof value?.toDate === "function") {
    const d = value.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime())
      ? d.toISOString().slice(0, 10)
      : "";
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  }

  if (typeof value === "string") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  }

  return "";
}

export default function ReportDateRangePicker({ from, to, onChange }: Props) {
  const value =
    from || to
      ? [from ? new Date(from) : null, to ? new Date(to) : null]
      : null;

  return (
    <div className="relative z-50 overflow-visible space-y-2">
      <label className="text-xs text-white/45">بازه تاریخ</label>

      <div className="relative">
        <DatePicker
          range
          portal
          calendar={persian}
          locale={persian_fa}
          value={value as any}
          onChange={(dates: any) => {
            const arr = Array.isArray(dates) ? dates : dates ? [dates] : [];
            const nextFrom = toISODate(arr[0]);
            const nextTo = toISODate(arr[1]);
            onChange(nextFrom, nextTo);
          }}
          format="YYYY/MM/DD"
          calendarPosition="bottom-right"
          containerClassName="w-full"
          inputClass="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 pr-11 text-sm text-white placeholder:text-white/25 outline-none transition-all focus:border-white/20 focus:bg-white/10"
          className="report-calendar"
          placeholder="انتخاب بازه شمسی"
          style={{ width: "100%" }}
          containerStyle={{ width: "100%" }}
        />

        <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
      </div>

      {(from || to) && (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/35">
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
            از: {from || "—"}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
            تا: {to || "—"}
          </span>

          <button
            type="button"
            onClick={() => onChange("", "")}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/55 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3 w-3" />
            پاک‌کردن
          </button>
        </div>
      )}
    </div>
  );
}