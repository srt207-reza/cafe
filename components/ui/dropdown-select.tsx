"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type DropdownOption = {
  value: string;
  label: string;
  disabled?: boolean;
  hint?: string;
};

type Props = {
  label?: string;
  placeholder?: string;
  options: DropdownOption[];
  value?: string;
  values?: string[];
  onChange: (next: string | string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
  helperText?: string;
  emptyText?: string;
};

export default function DropdownSelect({
  label,
  placeholder = "انتخاب کنید",
  options,
  value,
  values,
  onChange,
  multiple = false,
  searchable = true,
  disabled = false,
  className,
  triggerClassName,
  panelClassName,
  helperText,
  emptyText = "موردی پیدا نشد",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedValues = useMemo(
    () => (multiple ? values ?? [] : value ? [value] : []),
    [multiple, values, value]
  );

  const selectedLabels = useMemo(() => {
    const map = new Map(options.map((option) => [option.value, option.label]));
    return selectedValues.map((item) => map.get(item)).filter(Boolean) as string[];
  }, [options, selectedValues]);

  const activeLabel = multiple
    ? selectedLabels.length
      ? `${selectedLabels.length} مورد انتخاب شد`
      : placeholder
    : selectedLabels[0] ?? placeholder;

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((option) =>
      `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(q)
    );
  }, [options, query]);

  const toggle = (next: string) => {
    if (multiple) {
      const exists = selectedValues.includes(next);
      const updated = exists
        ? selectedValues.filter((item) => item !== next)
        : [...selectedValues, next];

      onChange(updated);
      return;
    }

    onChange(next);
    setOpen(false);
  };

  useEffect(() => {
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      {label ? (
        <label className="mb-2 block text-xs text-white/45">{label}</label>
      ) : null}

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen((v) => !v);
        }}
        className={cn(
          "group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-right text-sm text-white shadow-[0_10px_40px_rgba(0,0,0,0.12)] transition-all duration-200 hover:border-white/20 hover:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-gold-400/40 disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-gold-400/35 bg-white/[0.08] shadow-[0_18px_55px_rgba(0,0,0,0.24)]",
          triggerClassName
        )}
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,200,92,0.14),transparent_44%)] opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

        <span className="relative z-10 min-w-0 flex-1 truncate text-sm leading-6 text-white/90">
          {activeLabel}
        </span>

        <span className="relative z-10 flex items-center gap-2">
          {multiple && selectedLabels.length > 0 ? (
            <span className="hidden rounded-full border border-gold-400/20 bg-gold-400/10 px-2 py-0.5 text-[11px] font-medium text-gold-200 sm:inline-flex">
              {selectedLabels.length}
            </span>
          ) : null}
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-white/55 transition-transform duration-200",
              open && "rotate-180 text-gold-300"
            )}
          />
        </span>
      </button>

      {helperText ? (
        <p className="mt-2 text-xs leading-5 text-white/38">{helperText}</p>
      ) : null}

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "absolute left-0 right-0 top-[calc(100%+0.75rem)] z-50 overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#10131b] shadow-[0_25px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl",
              panelClassName
            )}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.16),transparent_55%)]" />

            {searchable ? (
              <div className="relative border-b border-white/8 px-3 py-3">
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2">
                  <Search className="h-4 w-4 text-white/35" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="جستجو..."
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/25"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="rounded-full p-1 text-white/35 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="relative max-h-72 overflow-auto p-2">
              {filteredOptions.length ? (
                filteredOptions.map((option, index) => {
                  const active = selectedValues.includes(option.value);
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      whileHover={{ x: 2 }}
                      onClick={() => !option.disabled && toggle(option.value)}
                      disabled={option.disabled}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-right transition-all",
                        active
                          ? "bg-gold-400/10 text-gold-100 ring-1 ring-gold-400/15"
                          : "text-white/72 hover:bg-white/[0.05] hover:text-white",
                        option.disabled && "cursor-not-allowed opacity-40"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">
                            {option.label}
                          </span>
                          {index === 0 ? (
                            <Sparkles className="h-3.5 w-3.5 text-gold-300/90" />
                          ) : null}
                        </div>
                        {option.hint ? (
                          <p className="mt-1 truncate text-xs text-white/35">
                            {option.hint}
                          </p>
                        ) : null}
                      </div>

                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all",
                          active
                            ? "border-gold-400/35 bg-gold-400/15 text-gold-200"
                            : "border-white/10 bg-white/[0.04] text-white/20"
                        )}
                      >
                        <Check className={cn("h-3.5 w-3.5", active ? "opacity-100" : "opacity-0")} />
                      </span>
                    </motion.button>
                  );
                })
              ) : (
                <div className="px-4 py-8 text-center text-sm text-white/35">
                  {emptyText}
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
