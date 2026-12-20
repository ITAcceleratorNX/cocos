"use client";

import { Select, type SelectOption } from "@/components/ui/Select";
import { DatePicker } from "@/components/ui/DatePicker";
import { useI18n } from "@/components/I18nProvider";

type Field =
  | { kind: "select"; name: string; label: string; id?: string; defaultValue?: string; options: SelectOption[] }
  | { kind: "date"; name: string; label: string; id?: string; defaultValue?: string };

export function FilterBar({ fields }: { fields: Field[] }) {
  const { t } = useI18n();

  return (
    <form className="form-grid" method="get">
      {fields.map((f) => (
        <div className="form-field" key={f.name}>
          <label htmlFor={f.id || f.name}>{f.label}</label>
          {f.kind === "select" ? (
            <Select
              id={f.id || f.name}
              name={f.name}
              defaultValue={f.defaultValue || ""}
              options={f.options}
            />
          ) : (
            <DatePicker
              id={f.id || f.name}
              name={f.name}
              defaultValue={f.defaultValue || ""}
            />
          )}
        </div>
      ))}
      <div className="form-field" style={{ alignSelf: "end" }}>
        <button type="submit" className="btn btn-primary">
          {t("apply")}
        </button>
      </div>
    </form>
  );
}

