"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const { data, error } = await createClient().auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: {
        data: { app: "welkit", full_name: String(fd.get("full_name")), company_name: String(fd.get("company_name")) },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/app`,
      },
    });
    setLoading(false);
    if (error) return setError(error.message);
    if (!data.session) return setCheckEmail(true);
    router.replace("/app");
    router.refresh();
  }

  if (checkEmail)
    return (
      <div className="space-y-3 text-center">
        <h1 className="font-display text-2xl font-semibold">Confirme seu e-mail</h1>
        <p className="text-sm text-ink/65">Enviamos um link de confirmação. Seu teste de 24 horas começa assim que a conta é criada.</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-semibold">Crie sua conta</h1>
        <p className="text-sm text-ink/60">24 horas grátis, sem cartão. Depois é só escolher um plano.</p>
      </div>
      <div>
        <label className="label" htmlFor="company_name">Empresa / hospedagem</label>
        <input className="input" id="company_name" name="company_name" required placeholder="Pousada Mar Azul" />
      </div>
      <div>
        <label className="label" htmlFor="full_name">Seu nome</label>
        <input className="input" id="full_name" name="full_name" required autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input className="input" id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">Senha</label>
        <input className="input" id="password" name="password" type="password" minLength={8} required autoComplete="new-password" />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-coral w-full" disabled={loading}>{loading ? "Criando…" : "Começar teste grátis"}</button>
      <p className="text-center text-sm text-ink/60">
        Já tem conta? <Link className="font-semibold text-brand" href="/entrar">Entrar</Link>
      </p>
    </form>
  );
}
