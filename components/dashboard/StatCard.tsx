export function StatCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return (
    <article className="rounded-2xl border border-[#dedfd8] bg-white p-5 shadow-sm">
      <p className="text-sm text-[#62635d]">{label}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      {helper ? <p className="mt-2 text-sm text-[#62635d]">{helper}</p> : null}
    </article>
  );
}
