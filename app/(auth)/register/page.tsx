import { registerAction } from "../actions";
import { RegisterForm } from "./form";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#f6f7f5] px-5 py-16 text-[#151515]">
      <div className="mx-auto max-w-md rounded-2xl border border-[#dedfd8] bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-[#024ad8]">Meka Asia Property</p>
        <h1 className="mt-3 text-3xl font-semibold">Daftar Customer</h1>
        <RegisterForm action={registerAction} />
      </div>
    </main>
  );
}
