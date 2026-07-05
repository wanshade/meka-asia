import type { ReactNode } from "react";

type SubmitButtonProps = {
  children: ReactNode;
  disabled?: boolean;
};

export function SubmitButton({ children, disabled }: SubmitButtonProps) {
  return (
    <button
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#024ad8] px-5 text-sm font-semibold text-white transition hover:bg-[#0e3191] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#024ad8] disabled:opacity-60"
      disabled={disabled}
      type="submit"
    >
      {children}
    </button>
  );
}
