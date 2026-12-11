/** Contato da plataforma para contratar o plano (fase sem pagamento online). */
export function planRequestLink(companyName: string | null, detail: string) {
  const who = companyName ? ` para ${companyName}` : "";
  const msg = `Olá! Quero contratar o Welkit${who}: ${detail}.`;
  const wa = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "");
  if (wa) return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (email) return `mailto:${email}?subject=${encodeURIComponent("Plano Welkit")}&body=${encodeURIComponent(msg)}`;
  return null;
}
