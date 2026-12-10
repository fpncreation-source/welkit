import { requireCompany } from "@/lib/data";
import { isActive } from "@/lib/entitlements";
import { BrandForm } from "./BrandForm";

export const metadata = { title: "Marca e contato" };

export default async function BrandPage() {
  const { company } = await requireCompany();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-semibold">Marca e contato</h1>
      <p className="mt-1 text-sm text-ink/60">Aplicado a todos os guias. Cada unidade pode ter cores e contato próprios.</p>
      <BrandForm company={company} canEdit={isActive(company)} />
    </div>
  );
}
