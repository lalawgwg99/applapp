import { notFound } from "next/navigation";
import { serviceSchemas } from "@/lib/serviceSchemas";
import InquiryForm from "@/components/inquiry/InquiryForm";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return Object.keys(serviceSchemas).map((slug) => ({ slug }));
}

export default function ServicePage({ params }: Props) {
  const schema = serviceSchemas[params.slug];
  if (!schema) notFound();

  return (
    <div className="section-block">
      <div className="page-wrap max-w-4xl">
        <div className="mb-8">
          <span className="eyebrow">Service Intake</span>
          <h1 className="headline-lg mt-4">{schema.name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--page-muted)] sm:text-base">
            這不是單純表單，而是購前預檢。你填的每個欄位，後面都會影響風險判斷、報價與可預約時段。
          </p>
        </div>
        <div className="surface-panel rounded-[30px] p-6 sm:p-8">
          <div className="mb-6 grid gap-3 md:grid-cols-3">
            {[
              { title: "先做條件預檢", desc: "樓層、地址與安裝限制先收斂" },
              { title: "自動產出初估", desc: "建立案件後直接看第一版報價" },
              { title: "後台可直接接手", desc: "客服與技師看到的是同一筆案件" },
            ].map((item) => (
              <div key={item.title} className="rounded-[22px] border border-[rgba(24,56,71,0.08)] bg-white/60 p-4">
                <h2 className="font-semibold text-[var(--navy)]">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--page-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
          <InquiryForm serviceSlug={params.slug} fields={schema.fields} />
        </div>
      </div>
    </div>
  );
}
