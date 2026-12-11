import Link from "next/link";
import { ArrowRight, FileDown, Globe2, Languages, MapPin, Palette, QrCode, WashingMachine } from "lucide-react";
import { Logo } from "@/components/Logo";
import { PriceCalculator } from "@/components/PriceCalculator";
import { createClient } from "@/lib/supabase/server";
import { getAddons, getPriceTiers } from "@/lib/data";

const DEMOS = [
  {
    slug: "vento-leste-icaraizinho",
    tag: "Hotel",
    name: "Hotel Vento Leste — Icaraizinho",
    text: "Pousada pé na areia com piscina, kitesurf, marés e vento, extras com botão Pedir e avaliação no Google, Tripadvisor e Booking.",
    cover: "https://images.pexels.com/photos/8404188/pexels-photo-8404188.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
  {
    slug: "casa-mare-alta",
    tag: "Casa de temporada",
    name: "Casa Maré Alta",
    text: "Casa para temporada com Wi-Fi, equipamentos com foto, cesta de café da manhã, transfer e avaliação no Airbnb, Google e Tripadvisor.",
    cover: "https://images.pexels.com/photos/2300959/pexels-photo-2300959.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
];
const DEMO_LANGS = [
  ["pt", "PT"], ["en", "EN"], ["es", "ES"], ["fr", "FR"], ["it", "IT"],
] as const;

const FEATURES = [
  { icon: Languages, title: "5 idiomas automáticos", text: "Escreva em português e o Welkit traduz para inglês, espanhol, francês e italiano. Você revisa o que quiser." },
  { icon: Palette, title: "Com a sua marca", text: "Logotipo, foto de capa opcional e paleta de cores da empresa — ou cores próprias para cada unidade." },
  { icon: MapPin, title: "Mapa, rota e roteiro", text: "Mapa da localização, botões de rota no Google Maps e Waze e um roteiro escrito para chegar sem erro." },
  { icon: WashingMachine, title: "Equipamentos com foto", text: "Explique a máquina de lavar, o ar-condicionado ou o cofre com texto e uma imagem de apoio." },
  { icon: FileDown, title: "PDF pronto para imprimir", text: "Gere o PDF de cada idioma para enviar por e-mail ou deixar impresso na unidade." },
  { icon: QrCode, title: "Link online + QR Code", text: "O hóspede acessa pelo celular — sem baixar app. Atualizou, já está no ar." },
];

export default async function Home() {
  const supabase = await createClient();
  const [tiers, addons] = await Promise.all([getPriceTiers(supabase), getAddons(supabase)]);
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2 text-sm">
          <a href="#exemplos" className="hidden px-3 py-2 text-ink/70 hover:text-ink sm:inline">Exemplos</a>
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
            <a href="#exemplos" className="btn-ghost px-5 py-3 text-base">Ver exemplos</a>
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

      <section id="exemplos" className="mx-auto max-w-6xl px-5 pt-20">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Veja um guia pronto</h2>
          <p className="mt-2 text-ink/65">Dois exemplos de como o hóspede vê o guia no celular — toque para abrir, em qualquer um dos 5 idiomas.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {DEMOS.map((d) => (
            <article key={d.slug} className="card overflow-hidden">
              <Link href={`/g/${d.slug}/pt`} className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.cover} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              </Link>
              <div className="p-6">
                <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-brand">{d.tag}</span>
                <h3 className="mt-3 font-display text-xl font-semibold">{d.name}</h3>
                <p className="mt-1.5 text-sm text-ink/65">{d.text}</p>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Link href={`/g/${d.slug}/pt`} className="btn-primary px-4 py-2 text-sm">
                    Abrir guia <ArrowRight className="size-4" />
                  </Link>
                  {DEMO_LANGS.slice(1).map(([l, label]) => (
                    <Link key={l} href={`/g/${d.slug}/${l}`} className="btn-ghost px-3 py-2 text-xs">{label}</Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-ink/45">Empresas e contatos fictícios, criados para demonstração.</p>
      </section>

      <section id="precos" className="mx-auto max-w-6xl px-5 py-20">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Um plano, preço por propriedade</h2>
          <p className="mt-2 text-ink/65">R$ 39 por ano para cada propriedade, com tudo incluso. Teste grátis por 1 dia.</p>
        </div>
        <div className="mt-10">
          <PriceCalculator tiers={tiers} addons={addons} mode="landing" />
        </div>
      </section>

      <footer className="border-t border-ink/10 py-10 text-center text-sm text-ink/50">
        <Logo className="mb-2 text-base" />
        <p>© {new Date().getFullYear()} Welkit</p>
      </footer>
    </div>
  );
}
