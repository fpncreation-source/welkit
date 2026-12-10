"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Entrada vinda do Hotelapp (mesmo Supabase): o Hotelapp abre
 *   /auth/sso#access_token=…&refresh_token=…&next=/app
 * e a sessão é reaproveitada aqui, sem pedir senha de novo. O fragmento (#) não vai para o servidor nem para logs.
 */
export default function SsoPage() {
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    const access_token = h.get("access_token");
    const refresh_token = h.get("refresh_token");
    const next = h.get("next")?.startsWith("/") ? h.get("next")! : "/app";
    history.replaceState(null, "", window.location.pathname);
    if (!access_token || !refresh_token) {
      window.location.replace("/entrar");
      return;
    }
    createClient()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => (error ? setErro("Sessão expirada. Entre novamente.") : window.location.replace(next)));
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-ink/60">
      {erro ? <p>{erro} <a className="font-semibold text-brand underline" href="/entrar">Entrar</a></p> : <p>Abrindo o Guia do Hóspede…</p>}
    </div>
  );
}
