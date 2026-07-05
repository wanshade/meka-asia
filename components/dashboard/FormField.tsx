import type { ReactNode } from "react";

export function FormField({ label, children, helper }: { label: string; children: ReactNode; helper?: string }) {
  return (
    <label className="block text-sm font-medium">
      <span>{label}</span>
      <div className="mt-2">{children}</div>
      {helper ? <p className="mt-1 text-xs text-[#62635d]">{helper}</p> : null}
    </label>
  );
}
