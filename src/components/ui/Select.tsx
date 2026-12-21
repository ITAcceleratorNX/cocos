"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";

export type SelectOption = { value: string; label: string };

type Props = {
  id?: string;
  name?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
};

export function Select({
  id,
  name,
  options,
  value: controlled,
  defaultValue = "",
  onChange,
  placeholder,
  disabled,
  className = "",
  required,
}: Props) {
  const { t } = useI18n();
  const ph = placeholder ?? t("ui_select_placeholder");
  const autoId = useId();
  const fieldId = id || autoId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue);
  const value = controlled !== undefined ? controlled : internal;

  const selected = options.find((o) => o.value === value);
  const label = selected?.label || ph;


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

  function pick(next: string) {
    if (controlled === undefined) setInternal(next);
    onChange?.(next);
    setOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className={`ui-select ${open ? "is-open" : ""} ${disabled ? "is-disabled" : ""} ${className}`.trim()}
    >
      {name ? <input type="hidden" name={name} value={value} required={required && !value} /> : null}
      <button
        type="button"
        id={fieldId}
        className="ui-select__trigger input"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((v) => !v)}
      >
        <span className={`ui-select__value ${selected ? "" : "ui-select__placeholder"}`.trim()}>{label}</span>
        <span className="ui-select__chevron" aria-hidden />
      </button>
      {open && (
        <ul className="ui-select__menu" role="listbox" aria-labelledby={fieldId}>
          {options.map((o) => (
            <li key={o.value || "__empty"}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ui-select__option ${o.value === value ? "is-active" : ""}`}
                onClick={() => pick(o.value)}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
