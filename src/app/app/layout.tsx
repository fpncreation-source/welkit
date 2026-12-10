import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { requireCompany } from "@/lib/data";
import { hasPaidPlan, inTrial, trialRemaining } from "@/lib/entitlements";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-sand/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <Link href="/app"><Logo /></Link>
          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link href="/app" className="rounded-full px-3 py-1.5 hover:bg-white">Guias</Link>
            <Link href="/app/marca" className="rounded-full px-3 py-1.5 hover:bg-white">Marca e contato</Link>
            <Link href="/app/planos" className="rounded-full px-3 py-1.5 hover:bg-white">Plano</Link>
            <Suspense>
              <AdminLink />
            </Suspense>
          </nav>
          <form action="/auth/sair" method="post" className="ml-auto">
            <button className="text-sm text-ink/60 hover:text-ink">Sair</button>
          </form>
        </div>
        <Suspense>
          <PlanBanner />
        </Suspense>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}

async function AdminLink() {
  const { supabase } = await requireCompany();
  const { data } = await supabase.rpc("is_app_admin");
  if (!data) return null;
  return <Link href="/app/admin" className="rounded-full px-3 py-1.5 text-coral hover:bg-white">Admin</Link>;
}

async function PlanBanner() {
  const { company } = await requireCompany();
  if (hasPaidPlan(company)) return null;
  if (inTrial(company))
    return (
      <div className="bg-brand px-5 py-2 text-center text-sm text-white">
        Teste grátis: restam <strong>{trialRemaining(company)}</strong>.{" "}
        <Link href="/app/planos" className="underline underline-offset-2">Escolher plano</Link>
      </div>
    );
  return (
    <div className="bg-coral px-5 py-2 text-center text-sm text-white">
      Seu teste terminou. Os guias estão salvos, mas a edição e o link online estão pausados.{" "}
      <Link href="/app/planos" className="font-semibold underline underline-offset-2">Escolher um plano</Link>
    </div>
  );
}
