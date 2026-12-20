"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";


const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toYmd(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseYmd(s: string): Date | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function formatDisplay(s: string) {
  const d = parseYmd(s);
  if (!d) return "";
  return d.toLocaleDateString("ru-KZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

type Props = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  required?: boolean;
};

export function DatePicker({
  id,
  name,
  value: controlled,
  defaultValue = "",
  onChange,
  disabled,
  placeholder,
  className = "",
  required,
}: Props) {
  const { t } = useI18n();
  const ph = placeholder ?? t("ui_date_placeholder");
  const autoId = useId();
  const fieldId = id || autoId;

  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue);
  const value = controlled !== undefined ? controlled : internal;

  const selected = parseYmd(value);
  const [view, setView] = useState(() => selected || new Date());

  useEffect(() => {
    const d = parseYmd(value);
    if (d) setView(new Date(d.getFullYear(), d.getMonth(), 1));
  }, [value]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => {
    const year = view.getFullYear();
    const month = view.getMonth();
    const first = new Date(year, month, 1);
    // Monday-based
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const items: { key: string; day: number | null; ymd?: string }[] = [];
    for (let i = 0; i < startPad; i++) items.push({ key: `e-${i}`, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${year}-${pad(month + 1)}-${pad(d)}`;
      items.push({ key: ymd, day: d, ymd });
    }
    while (items.length % 7 !== 0) {
      items.push({ key: `t-${items.length}`, day: null });
    }
    return items;
  }, [view]);

  function pick(ymd: string) {
    if (controlled === undefined) setInternal(ymd);
    onChange?.(ymd);
    setOpen(false);
  }

  function clear() {
    if (controlled === undefined) setInternal("");
    onChange?.("");
    setOpen(false);
  }

  const today = toYmd(new Date());
  const display = value ? formatDisplay(value) : "";

  return (
    <div
      ref={rootRef}
      className={`ui-date ${open ? "is-open" : ""} ${disabled ? "is-disabled" : ""} ${className}`.trim()}
    >
      {name ? <input type="hidden" name={name} value={value} required={required && !value} /> : null}
      <button
        type="button"
        id={fieldId}
        className="ui-date__trigger input"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((v) => !v)}
      >
        <span className={display ? "" : "ui-select__placeholder"}>{display || ph}</span>

        <span className="ui-date__icon" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
            <path d="M3 10h18" stroke="currentColor" strokeWidth="1.6" />
            <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="ui-calendar" role="dialog" aria-label="Календарь">
          <div className="ui-calendar__head">
            <button
              type="button"
              className="ui-calendar__nav"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
              aria-label="Предыдущий месяц"
            >
              ‹
            </button>
            <div className="ui-calendar__title">
              {MONTHS[view.getMonth()]} {view.getFullYear()}
            </div>
            <button
              type="button"
              className="ui-calendar__nav"
              onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
              aria-label="Следующий месяц"
            >
              ›
            </button>
          </div>
          <div className="ui-calendar__weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="ui-calendar__grid">
            {cells.map((c) =>
              c.day == null ? (
                <span key={c.key} className="ui-calendar__day is-empty" />
              ) : (
                <button
                  key={c.key}
                  type="button"
                  className={`ui-calendar__day ${c.ymd === value ? "is-selected" : ""} ${c.ymd === today ? "is-today" : ""}`}
                  onClick={() => c.ymd && pick(c.ymd)}
                >
                  {c.day}
                </button>
              ),
            )}
          </div>
          <div className="ui-calendar__foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => pick(today)}>
              {t("ui_today")}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
              {t("ui_clear")}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
