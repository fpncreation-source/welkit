import Link from "next/link";
import { Check, FileDown, Globe2, Languages, MapPin, Palette, QrCode, WashingMachine } from "lucide-react";
import { Logo } from "@/components/Logo";
import { MARKETING_PLANS } from "@/lib/plans";
import { brl } from "@/lib/format";

const FEATURES = [
  { icon: Languages, title: "5 idiomas automáticos", text: "Escreva em português e o Welkit traduz para inglês, espanhol, francês e italiano. Você revisa o que quiser." },
  { icon: Palette, title: "Com a sua marca", text: "Logotipo, foto de capa opcional e paleta de cores da empresa — ou cores próprias para cada unidade." },
  { icon: MapPin, title: "Mapa, rota e roteiro", text: "Mapa da localização, botões de rota no Google Maps e Waze e um roteiro escrito para chegar sem erro." },
  { icon: WashingMachine, title: "Equipamentos com foto", text: "Explique a máquina de lavar, o ar-condicionado ou o cofre com texto e uma imagem de apoio." },
  { icon: FileDown, title: "PDF pronto para imprimir", text: "Gere o PDF de cada idioma para enviar por e-mail ou deixar impresso na unidade." },
  { icon: QrCode, title: "Link online + QR Code", text: "No plano Online, o hóspede acessa pelo celular — sem baixar app. Atualizou, já está no ar." },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2 text-sm">
          <a href="#precos" className="hidden px-3 py-2 text-ink/70 hover:text-ink sm:inline">Preços</a>
          <Link href="/entrar" className="px-3 py-2 text-ink/70 hover:text-ink">Entrar</Link>
          <Link href="/cadastro" className="btn-primary">Testar grátis</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-20 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand ring-1 ring-brand/15">
            <Globe2 className="size-3.5" /> PT · EN · ES · FR · IT
          </p>
          <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            O manual do hóspede que fala a língua de quem chega.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink/70">
            Para casas de temporada, pousadas e redes de hotéis. Monte o guia de boas-vindas de cada unidade
            com sua marca, em 5 idiomas, e entregue em PDF ou por link.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/cadastro" className="btn-coral px-6 py-3 text-base">Criar meu guia — 24h grátis</Link>
            <span className="text-sm text-ink/60">Sem cartão no teste.</span>
          </div>
        </div>

        <div className="relative mx-auto w-[290px]">
          <div className="rounded-[2.6rem] bg-ink p-2.5 shadow-2xl shadow-brand/30">
            <div className="overflow-hidden rounded-[2.1rem] bg-[#F4EDE4]">
              <div className="relative h-44 bg-gradient-to-br from-[#1F4E5F] to-[#2d7286] p-5 text-white">
                <div className="flex items-center justify-between text-[10px] font-semibold opacity-90">
                  <span className="rounded-full bg-white/20 px-2 py-0.5">Casa Maré</span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5">🇬🇧 EN</span>
                </div>
                <p className="mt-10 text-[11px] uppercase tracking-widest opacity-80">Welcome Guide</p>
                <p className="font-display text-2xl font-semibold">Casa Maré · Jeri</p>
              </div>
              <div className="space-y-2.5 p-4">
                {[
                  ["📍", "Getting here", "Route + map"],
                  ["🔑", "Check-in", "from 3 pm"],
                  ["📶", "Wi-Fi", "CasaMare_5G"],
                  ["🧺", "Appliances", "4 items"],
                  ["🍽️", "Where to eat", "6 places"],
                ].map(([e, t, s]) => (
                  <div key={t} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                    <span className="text-lg">{e}</span>
                    <div className="leading-tight">
                      <p className="text-sm font-semibold">{t}</p>
                      <p className="text-[11px] text-ink/50">{s}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Tudo o que o hóspede pergunta, num lugar só.</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl bg-sand p-6">
                <f.icon className="size-6 text-brand" />
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-ink/65">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="precos" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">Planos por quantidade de guias</h2>
        <p className="mt-2 text-ink/65">
          Cada casa ou hotel é um guia. Escolha <strong>PDF</strong> (exportação) ou <strong>Online</strong> (link + QR Code + PDF).
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {MARKETING_PLANS.map((p, i) => (
            <div key={p.key} className={`card p-6 ${i === 1 ? "ring-2 ring-coral" : ""}`}>
              <p className="text-sm font-semibold text-brand">{p.name}</p>
              <p className="mt-1 text-xs text-ink/55">{p.for}</p>
              <p className="mt-4 text-sm text-ink/60">Até <strong className="text-ink">{p.max_guides}</strong> {p.max_guides === 1 ? "guia" : "guias"}</p>
              <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between"><span>PDF</span><strong>{brl(p.pdf)}/mês</strong></div>
                <div className="flex justify-between"><span>Online + PDF</span><strong>{brl(p.online)}/mês</strong></div>
              </div>
            </div>
          ))}
        </div>
        <ul className="mt-8 grid gap-2 text-sm text-ink/70 sm:grid-cols-3">
          {["Teste grátis por 24 horas", "Troque de plano quando quiser", "Contato diferente por unidade"].map((t) => (
            <li key={t} className="flex items-center gap-2"><Check className="size-4 text-brand" /> {t}</li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-ink/10 py-10 text-center text-sm text-ink/50">
        <Logo className="mb-2 text-base" />
        <p>© {new Date().getFullYear()} Welkit</p>
      </footer>
    </div>
  );
}
