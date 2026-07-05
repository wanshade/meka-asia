import type { ReactNode } from "react";

export function DataCard({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#dedfd8] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-4">
        {title ? <h2 className="text-lg font-semibold">{title}</h2> : <span />}
        {action}
      </div>
      {children}
    </section>
  );
}
