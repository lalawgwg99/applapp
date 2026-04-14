"use client";

import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FormField } from "@repo/types";
import DynamicFormField from "./DynamicFormField";

interface Props {
  serviceSlug: string;
  fields: FormField[];
}

const CITIES = ["台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市", "基隆市", "新竹市", "嘉義市"];

export default function InquiryForm({ serviceSlug, fields }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Record<string, unknown>>();

  const onSubmit = async (data: Record<string, unknown>) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceSlug, formData: data }),
      });
      const json = await res.json();
      if (res.ok) {
        router.push(`/service-requests/${json.requestNo}/quote`);
      } else {
        const message = json?.error?.message ?? "送出失敗，請稍後再試";
        alert(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="form-section">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[var(--navy)]">聯絡資訊</h2>
          <p className="mt-1 text-sm text-[var(--page-muted)]">先確保客服與技師看到的是同一組聯絡與地址資料。</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">姓名 <span className="text-[var(--danger)]">*</span></label>
            <input type="text" className="input-shell" {...register("_name", { required: "姓名為必填" })} />
            {errors["_name"] && <p className="text-xs text-[var(--danger)]">{errors["_name"].message as string}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">手機號碼 <span className="text-[var(--danger)]">*</span></label>
            <input
              type="tel"
              className="input-shell"
              placeholder="09xxxxxxxx"
              {...register("_phone", {
                required: "手機號碼為必填",
                pattern: { value: /^09\d{8}$/, message: "請輸入正確手機號碼" },
              })}
            />
            {errors["_phone"] && <p className="text-xs text-[var(--danger)]">{errors["_phone"].message as string}</p>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[var(--navy)]">服務地址與希望時段</h2>
          <p className="mt-1 text-sm text-[var(--page-muted)]">地址與時段不只是預約資訊，也會影響可服務區域與派工容量。</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">縣市 <span className="text-[var(--danger)]">*</span></label>
            <select className="input-shell" {...register("_city", { required: "請選擇縣市" })}>
              <option value="">請選擇</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors["_city"] && <p className="text-xs text-[var(--danger)]">{errors["_city"].message as string}</p>}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">行政區 <span className="text-[var(--danger)]">*</span></label>
            <input type="text" placeholder="例：信義區" className="input-shell" {...register("_district", { required: "請填寫行政區" })} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">詳細地址 <span className="text-[var(--danger)]">*</span></label>
            <input type="text" placeholder="路/街/巷/弄/號" className="input-shell" {...register("_address", { required: "請填寫地址" })} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">希望服務日期</label>
            <input type="date" className="input-shell" {...register("_preferredDate")} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[var(--navy)]">希望時段</label>
            <select className="input-shell" {...register("_preferredTime")}>
              <option value="">不限</option>
              <option value="09:00-12:00">上午 09:00–12:00</option>
              <option value="13:00-17:00">下午 13:00–17:00</option>
              <option value="17:00-20:00">傍晚 17:00–20:00</option>
            </select>
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[var(--navy)]">安裝條件</h2>
          <p className="mt-1 text-sm text-[var(--page-muted)]">這些欄位會進入風險判斷與第一版報價，不建議空泛填寫。</p>
        </div>
        <div className="space-y-5">
          {fields.map((field) => (
            <DynamicFormField key={field.key} field={field} register={register} errors={errors} />
          ))}
        </div>
      </div>

      <div className="surface-dark rounded-[28px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">送出後立即進入初估報價</h2>
            <p className="mt-1 text-sm text-white/65">這一步不是送客服信箱，而是直接建立案件、預檢與報價流程。</p>
          </div>
          <button type="submit" disabled={submitting} className="button-primary disabled:opacity-50">
            {submitting ? "送出中..." : "送出預檢並取得報價"}
          </button>
        </div>
      </div>
    </form>
  );
}
