"use client";

import type { FormField } from "@repo/types";
import { UseFormRegister, FieldErrors } from "react-hook-form";

interface Props {
  field: FormField;
  register: UseFormRegister<Record<string, unknown>>;
  errors: FieldErrors<Record<string, unknown>>;
}

export default function DynamicFormField({ field, register, errors }: Props) {
  const error = errors[field.key]?.message as string | undefined;
  const baseInput = "input-shell";

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-[var(--navy)]">
        {field.label}
        {field.required && <span className="ml-1 text-[var(--danger)]">*</span>}
      </label>

      {field.hint && <p className="text-xs text-[var(--page-muted)]">{field.hint}</p>}

      {field.type === "text" && (
        <input
          type="text"
          placeholder={field.placeholder}
          className={baseInput}
          {...register(field.key, { required: field.required ? `${field.label}為必填` : false })}
        />
      )}

      {field.type === "number" && (
        <input
          type="number"
          placeholder={field.placeholder}
          className={baseInput}
          {...register(field.key, { required: field.required ? `${field.label}為必填` : false })}
        />
      )}

      {field.type === "textarea" && (
        <textarea
          rows={4}
          placeholder={field.placeholder}
          className={baseInput}
          {...register(field.key, { required: field.required ? `${field.label}為必填` : false })}
        />
      )}

      {field.type === "select" && (
        <select className={baseInput} {...register(field.key, { required: field.required ? `${field.label}為必填` : false })}>
          <option value="">請選擇</option>
          {field.options?.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}

      {field.type === "radio" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options?.map((opt) => (
            <label key={opt} className="flex items-center gap-3 rounded-2xl border border-[rgba(24,56,71,0.08)] bg-white/60 px-4 py-3 text-sm text-[var(--navy)]">
              <input
                type="radio"
                value={opt}
                className="accent-[var(--copper)]"
                {...register(field.key, { required: field.required ? `${field.label}為必填` : false })}
              />
              {opt}
            </label>
          ))}
        </div>
      )}

      {field.type === "checkbox" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {field.options?.map((opt) => (
            <label key={opt} className="flex items-center gap-3 rounded-2xl border border-[rgba(24,56,71,0.08)] bg-white/60 px-4 py-3 text-sm text-[var(--navy)]">
              <input
                type="checkbox"
                value={opt}
                className="accent-[var(--copper)]"
                {...register(field.key, { required: field.required ? "至少選擇一項" : false })}
              />
              {opt}
            </label>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
    </div>
  );
}
