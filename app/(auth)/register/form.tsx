"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthActionState } from "../actions";

const initialState: AuthActionState = { error: null };

type RegisterFormProps = {
  action: (state: AuthActionState, formData: FormData) => Promise<AuthActionState>;
};

export function RegisterForm({ action }: RegisterFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <>
      <form action={formAction} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">
          Nama
          <input
            name="name"
            required
            className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2"
          />
        </label>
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
          Nomor HP
          <input
            name="phone"
            required
            className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            minLength={8}
            required
            className="mt-2 w-full rounded-lg border border-[#dedfd8] px-3 py-2"
          />
        </label>
        {state.error ? <p className="text-sm font-medium text-red-600">{state.error}</p> : null}
        <button
          className="w-full rounded-lg bg-[#024ad8] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          Daftar
        </button>
      </form>
      <p className="mt-5 text-sm text-[#62635d]">
        Sudah punya akun?{" "}
        <Link className="text-[#024ad8]" href="/login">
          Login
        </Link>
      </p>
    </>
  );
}
