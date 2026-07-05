"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthActionState } from "../actions";

const initialState: AuthActionState = { error: null };

type LoginFormProps = {
  action: (state: AuthActionState, formData: FormData) => Promise<AuthActionState>;
};

export function LoginForm({ action }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <>
      <form action={formAction} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2"
          />
        </label>
        {state.error ? <p className="text-sm font-medium text-red-600">{state.error}</p> : null}
        <button
          className="w-full rounded-lg bg-[#204130] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173426] disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          Masuk
        </button>
      </form>
      <p className="mt-5 text-sm text-[#62635d]">
        Belum punya akun?{" "}
        <Link className="text-[#024ad8]" href="/register">
          Daftar
        </Link>
      </p>
    </>
  );
}
