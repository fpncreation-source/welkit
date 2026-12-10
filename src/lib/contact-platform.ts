/** Contato da plataforma para contratar planos (fase sem pagamento online). */
export function planRequestLink(companyName: string, planLabel: string) {
  const msg = `Olá! Quero contratar o Welkit — plano ${planLabel} — para ${companyName}.`;
  const wa = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "");
  if (wa) return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (email) return `mailto:${email}?subject=${encodeURIComponent("Plano Welkit")}&body=${encodeURIComponent(msg)}`;
  return null;
}
