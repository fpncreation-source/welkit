import type { Locale } from "./i18n";

export type SectionKind =
  | "welcome"
  | "rules"
  | "how_to_arrive"
  | "checkin"
  | "wifi"
  | "host"
  | "accommodation"
  | "parking"
  | "equipment"
  | "pool"
  | "laundry"
  | "trash"
  | "pets"
  | "restaurants"
  | "things_to_do"
  | "useful_phones"
  | "useful_info"
  | "checkout"
  | "sea"
  | "extras"
  | "review"
  | "custom";

export type ItemMode = "none" | "equipment" | "place" | "phone" | "extra";

export interface SectionDef {
  kind: SectionKind;
  icon: string; // nome do ícone lucide
  items: ItemMode;
  /** Campos não traduzíveis guardados em section.data */
  dataFields?: { key: string; label: string; placeholder?: string }[];
  titles: Record<Locale, string>;
  hint: string; // dica para quem está preenchendo (PT)
  inBottomNav?: boolean;
}

export const SECTION_DEFS: SectionDef[] = [
  {
    kind: "welcome",
    icon: "Heart",
    items: "none",
    titles: { pt: "Boas-vindas", en: "Welcome", es: "Bienvenida", fr: "Bienvenue", it: "Benvenuto" },
    hint: "Mensagem de acolhimento ao hóspede.",
  },
  {
    kind: "rules",
    icon: "ScrollText",
    items: "none",
    inBottomNav: true,
    titles: { pt: "Regras da casa", en: "House rules", es: "Normas de la casa", fr: "Règlement intérieur", it: "Regole della casa" },
    hint: "Horário de silêncio, fumo, visitas, festas…",
  },
  {
    kind: "how_to_arrive",
    icon: "MapPin",
    items: "none",
    inBottomNav: true,
    titles: { pt: "Como chegar", en: "Getting here", es: "Cómo llegar", fr: "Comment venir", it: "Come arrivare" },
    hint: "Roteiro escrito. O mapa e o link de rota usam o endereço da unidade.",
  },
  {
    kind: "checkin",
    icon: "KeyRound",
    items: "none",
    inBottomNav: true,
    dataFields: [{ key: "time", label: "Horário de check-in", placeholder: "a partir das 15h" }],
    titles: { pt: "Check-in", en: "Check-in", es: "Check-in", fr: "Arrivée", it: "Check-in" },
    hint: "Como pegar a chave, código da fechadura, portaria…",
  },
  {
    kind: "wifi",
    icon: "Wifi",
    items: "none",
    inBottomNav: true,
    dataFields: [
      { key: "network", label: "Nome da rede", placeholder: "Casa_Sunset" },
      { key: "password", label: "Senha", placeholder: "••••••••" },
    ],
    titles: { pt: "Wi-Fi", en: "Wi-Fi", es: "Wi-Fi", fr: "Wi-Fi", it: "Wi-Fi" },
    hint: "Rede e senha aparecem com botão de copiar.",
  },
  {
    kind: "host",
    icon: "UserRound",
    items: "none",
    titles: { pt: "Anfitrião", en: "Your host", es: "Anfitrión", fr: "Votre hôte", it: "Il tuo host" },
    hint: "Usa o contato da unidade (ou da empresa). Texto opcional.",
  },
  {
    kind: "accommodation",
    icon: "Home",
    items: "none",
    titles: { pt: "A acomodação", en: "The property", es: "El alojamiento", fr: "Le logement", it: "L'alloggio" },
    hint: "Quartos, camas, roupa de cama, ar-condicionado…",
  },
  {
    kind: "parking",
    icon: "Car",
    items: "none",
    titles: { pt: "Estacionamento", en: "Parking", es: "Aparcamiento", fr: "Stationnement", it: "Parcheggio" },
    hint: "Vaga, controle do portão, alternativas próximas.",
  },
  {
    kind: "equipment",
    icon: "WashingMachine",
    items: "equipment",
    titles: { pt: "Equipamentos", en: "Appliances", es: "Equipamiento", fr: "Équipements", it: "Elettrodomestici" },
    hint: "Um item por equipamento, com foto opcional para ajudar.",
  },
  {
    kind: "pool",
    icon: "Waves",
    items: "none",
    titles: { pt: "Piscina", en: "Pool", es: "Piscina", fr: "Piscine", it: "Piscina" },
    hint: "Horários, regras, toalhas.",
  },
  {
    kind: "laundry",
    icon: "Shirt",
    items: "none",
    titles: { pt: "Lavanderia", en: "Laundry", es: "Lavandería", fr: "Laverie", it: "Lavanderia" },
    hint: "Máquina, varal, produtos.",
  },
  {
    kind: "trash",
    icon: "Trash2",
    items: "none",
    titles: { pt: "Lixo e reciclagem", en: "Trash & recycling", es: "Basura y reciclaje", fr: "Déchets et tri", it: "Rifiuti e riciclo" },
    hint: "Onde descartar, dias de coleta.",
  },
  {
    kind: "pets",
    icon: "PawPrint",
    items: "none",
    titles: { pt: "Pets", en: "Pets", es: "Mascotas", fr: "Animaux", it: "Animali" },
    hint: "Regras para hóspedes com animais.",
  },
  {
    kind: "restaurants",
    icon: "UtensilsCrossed",
    items: "place",
    titles: { pt: "Onde comer", en: "Where to eat", es: "Dónde comer", fr: "Où manger", it: "Dove mangiare" },
    hint: "Restaurantes, cafés, padarias — com endereço e link.",
  },
  {
    kind: "things_to_do",
    icon: "Compass",
    items: "place",
    titles: { pt: "O que fazer", en: "Things to do", es: "Qué hacer", fr: "À faire", it: "Cosa fare" },
    hint: "Passeios, praias, atrações, roteiros.",
  },
  {
    kind: "useful_phones",
    icon: "Phone",
    items: "phone",
    titles: { pt: "Telefones úteis", en: "Useful numbers", es: "Teléfonos útiles", fr: "Numéros utiles", it: "Numeri utili" },
    hint: "Emergência, farmácia, táxi, hospital…",
  },
  {
    kind: "useful_info",
    icon: "Info",
    items: "none",
    titles: { pt: "Informações úteis", en: "Good to know", es: "Información útil", fr: "Bon à savoir", it: "Informazioni utili" },
    hint: "Mercados, farmácias, transporte, clima.",
  },
  {
    kind: "checkout",
    icon: "DoorOpen",
    items: "none",
    dataFields: [{ key: "time", label: "Horário de check-out", placeholder: "até as 11h" }],
    titles: { pt: "Check-out", en: "Check-out", es: "Check-out", fr: "Départ", it: "Check-out" },
    hint: "Onde deixar a chave, louça, lixo, ar-condicionado.",
  },
  {
    kind: "sea",
    icon: "Wind",
    items: "none",
    titles: { pt: "Marés e vento", en: "Tides & wind", es: "Mareas y viento", fr: "Marées et vent", it: "Maree e vento" },
    hint: "Tábua de marés e previsão de vento da região. Escolha a região e o que mostrar.",
  },
  {
    kind: "extras",
    icon: "ShoppingBag",
    items: "extra",
    titles: { pt: "Extras da estadia", en: "Stay extras", es: "Extras de la estancia", fr: "Services en option", it: "Servizi extra" },
    hint: "Itens que o hóspede pode contratar: café da manhã, transfer, passeio, late check-out… Cada um com preço e botão Pedir pelo WhatsApp.",
  },
  {
    kind: "review",
    icon: "Star",
    items: "none",
    dataFields: [
      { key: "google_url", label: "Link de avaliação no Google", placeholder: "https://g.page/r/…/review" },
      { key: "tripadvisor_url", label: "Link no Tripadvisor", placeholder: "https://www.tripadvisor.com.br/…" },
      { key: "airbnb_url", label: "Link no Airbnb", placeholder: "https://www.airbnb.com.br/rooms/…" },
      { key: "booking_url", label: "Link no Booking", placeholder: "https://www.booking.com/hotel/…" },
    ],
    titles: { pt: "Gostou da estadia?", en: "Enjoyed your stay?", es: "¿Te gustó tu estancia?", fr: "Vous avez aimé votre séjour ?", it: "Ti è piaciuto il soggiorno?" },
    hint: "Botões para o hóspede avaliar. Preencha só os links que você usa.",
  },
  {
    kind: "custom",
    icon: "Sparkles",
    items: "none",
    titles: { pt: "Nova seção", en: "New section", es: "Nueva sección", fr: "Nouvelle rubrique", it: "Nuova sezione" },
    hint: "Seção livre.",
  },
];

export const SECTION_BY_KIND = Object.fromEntries(SECTION_DEFS.map((d) => [d.kind, d])) as Record<
  SectionKind,
  SectionDef
>;

/** Seções criadas automaticamente em um guia novo. */
export const DEFAULT_SECTION_KINDS: SectionKind[] = [
  "welcome",
  "how_to_arrive",
  "checkin",
  "wifi",
  "rules",
  "accommodation",
  "equipment",
  "restaurants",
  "things_to_do",
  "useful_phones",
  "extras",
  "host",
  "checkout",
  "review",
];

/** Texto inicial de algumas seções (o anfitrião pode editar). */
const DEFAULT_BODY: Partial<Record<SectionKind, Record<Locale, string>>> = {
  review: {
    pt: "Sua avaliação ajuda muito o anfitrião e os próximos hóspedes.",
    en: "Your review means a lot to your host and to future guests.",
    es: "Tu reseña ayuda mucho al anfitrión y a los próximos huéspedes.",
    fr: "Votre avis aide beaucoup votre hôte et les prochains voyageurs.",
    it: "La tua recensione aiuta molto l'host e i prossimi ospiti.",
  },
};

export function defaultSectionContent(kind: SectionKind) {
  const def = SECTION_BY_KIND[kind];
  return Object.fromEntries(
    Object.entries(def.titles).map(([loc, title]) => [loc, { title, body: DEFAULT_BODY[kind]?.[loc as Locale] ?? "" }]),
  );
}
