"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Select } from "@/components/ui/Select";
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

/** Accepts `YYYY-MM-DDTHH:mm` or ISO; returns local datetime-local string */
function normalize(raw: string): string {
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) return raw.slice(0, 16);
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return `${toYmd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function split(v: string) {
  const n = normalize(v);
  if (!n) return { date: "", time: "12:00" };
  const [date, time] = n.split("T");
  return { date, time: time || "12:00" };
}

function formatDisplay(v: string) {
  const n = normalize(v);
  if (!n) return "";
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return n;
  return d.toLocaleString("ru-KZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
};

export function DateTimePicker({
  id,
  name,
  value: controlled,
  defaultValue = "",
  onChange,
  disabled,
  placeholder,
  className = "",
}: Props) {
  const { t } = useI18n();
  const ph = placeholder ?? t("ui_datetime_placeholder");
  const autoId = useId();
  const fieldId = id || autoId;

  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(() => normalize(defaultValue));
  const value = controlled !== undefined ? normalize(controlled) : internal;
  const { date, time } = split(value);

  const selectedDate = date ? new Date(`${date}T00:00:00`) : null;
  const [view, setView] = useState(
    () => (selectedDate && !Number.isNaN(selectedDate.getTime()) ? selectedDate : new Date()),
  );

  useEffect(() => {
    if (date) {
      const d = new Date(`${date}T00:00:00`);
      if (!Number.isNaN(d.getTime())) setView(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  }, [date]);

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
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const items: { key: string; day: number | null; ymd?: string }[] = [];
    for (let i = 0; i < startPad; i++) items.push({ key: `e-${i}`, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const ymd = `${year}-${pad(month + 1)}-${pad(d)}`;
      items.push({ key: ymd, day: d, ymd });
    }
    while (items.length % 7 !== 0) items.push({ key: `t-${items.length}`, day: null });
    return items;
  }, [view]);

  function emit(next: string) {
    const n = normalize(next);
    if (controlled === undefined) setInternal(n);
    onChange?.(n);
  }

  function pickDate(ymd: string) {
    emit(`${ymd}T${time || "12:00"}`);
  }

  function setTime(t: string) {
    emit(`${date || toYmd(new Date())}T${t}`);
  }

  const today = toYmd(new Date());
  const display = value ? formatDisplay(value) : "";

  return (
    <div
      ref={rootRef}
      className={`ui-date ${open ? "is-open" : ""} ${disabled ? "is-disabled" : ""} ${className}`.trim()}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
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
        <div className="ui-calendar ui-calendar--datetime" role="dialog" aria-label="Дата и время">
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
                  className={`ui-calendar__day ${c.ymd === date ? "is-selected" : ""} ${c.ymd === today ? "is-today" : ""}`}
                  onClick={() => c.ymd && pickDate(c.ymd)}
                >
                  {c.day}
                </button>
              ),
            )}
          </div>
          <div className="ui-calendar__time">
            <span className="label">Время</span>
            <div className="ui-calendar__time-row">
              <Select
                value={time.split(":")[0] || "12"}
                options={Array.from({ length: 24 }, (_, h) => ({
                  value: pad(h),
                  label: pad(h),
                }))}
                onChange={(h) => setTime(`${h}:${time.split(":")[1] || "00"}`)}
              />
              <span className="muted">:</span>
              <Select
                value={(() => {
                  const raw = Number(time.split(":")[1] || 0);
                  return pad(Math.round(raw / 5) * 5 % 60);
                })()}
                options={Array.from({ length: 12 }, (_, i) => {
                  const m = i * 5;
                  return { value: pad(m), label: pad(m) };
                })}
                onChange={(m) => setTime(`${time.split(":")[0] || "12"}:${m}`)}
              />
            </div>
          </div>
          <div className="ui-calendar__foot">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const now = new Date();
                emit(`${toYmd(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`);
              }}
            >
              {t("ui_now")}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                emit("");
                setOpen(false);
              }}
            >
              {t("ui_clear")}
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
              {t("ui_done")}
            </button>

          </div>
        </div>
      )}
    </div>
  );
}
