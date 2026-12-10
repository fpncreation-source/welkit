export const LOCALES = ["pt", "en", "es", "fr", "it"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, { short: string; name: string; flag: string }> = {
  pt: { short: "PT", name: "Português", flag: "🇧🇷" },
  en: { short: "EN", name: "English", flag: "🇬🇧" },
  es: { short: "ES", name: "Español", flag: "🇪🇸" },
  fr: { short: "FR", name: "Français", flag: "🇫🇷" },
  it: { short: "IT", name: "Italiano", flag: "🇮🇹" },
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Textos fixos da interface do guia (o que o hóspede vê). */
const UI = {
  pt: {
    welcomeGuide: "Guia de Boas-vindas",
    home: "Início",
    more: "Mais",
    sections: "Seções",
    openRoute: "Abrir rota no Google Maps",
    openWaze: "Abrir no Waze",
    call: "Ligar",
    whatsapp: "WhatsApp",
    email: "E-mail",
    website: "Site",
    network: "Rede",
    password: "Senha",
    copy: "Copiar",
    copied: "Copiado!",
    contact: "Contato",
    address: "Endereço",
    viewOnMap: "Ver no mapa",
    scanOnline: "Acesse a versão online",
    scanRoute: "Rota até a acomodação",
    page: "Página",
    unavailableTitle: "Guia indisponível",
    unavailableText: "Este guia não está disponível no momento. Entre em contato com seu anfitrião.",
    madeWith: "Feito com Welkit",
  },
  en: {
    welcomeGuide: "Welcome Guide",
    home: "Home",
    more: "More",
    sections: "Sections",
    openRoute: "Open route in Google Maps",
    openWaze: "Open in Waze",
    call: "Call",
    whatsapp: "WhatsApp",
    email: "Email",
    website: "Website",
    network: "Network",
    password: "Password",
    copy: "Copy",
    copied: "Copied!",
    contact: "Contact",
    address: "Address",
    viewOnMap: "View on map",
    scanOnline: "Open the online version",
    scanRoute: "Route to the property",
    page: "Page",
    unavailableTitle: "Guide unavailable",
    unavailableText: "This guide is not available right now. Please contact your host.",
    madeWith: "Made with Welkit",
  },
  es: {
    welcomeGuide: "Guía de Bienvenida",
    home: "Inicio",
    more: "Más",
    sections: "Secciones",
    openRoute: "Abrir ruta en Google Maps",
    openWaze: "Abrir en Waze",
    call: "Llamar",
    whatsapp: "WhatsApp",
    email: "Correo",
    website: "Sitio web",
    network: "Red",
    password: "Contraseña",
    copy: "Copiar",
    copied: "¡Copiado!",
    contact: "Contacto",
    address: "Dirección",
    viewOnMap: "Ver en el mapa",
    scanOnline: "Accede a la versión online",
    scanRoute: "Ruta hasta el alojamiento",
    page: "Página",
    unavailableTitle: "Guía no disponible",
    unavailableText: "Esta guía no está disponible en este momento. Contacta a tu anfitrión.",
    madeWith: "Hecho con Welkit",
  },
  fr: {
    welcomeGuide: "Guide de Bienvenue",
    home: "Accueil",
    more: "Plus",
    sections: "Rubriques",
    openRoute: "Ouvrir l'itinéraire dans Google Maps",
    openWaze: "Ouvrir dans Waze",
    call: "Appeler",
    whatsapp: "WhatsApp",
    email: "E-mail",
    website: "Site web",
    network: "Réseau",
    password: "Mot de passe",
    copy: "Copier",
    copied: "Copié !",
    contact: "Contact",
    address: "Adresse",
    viewOnMap: "Voir sur la carte",
    scanOnline: "Accédez à la version en ligne",
    scanRoute: "Itinéraire jusqu'au logement",
    page: "Page",
    unavailableTitle: "Guide indisponible",
    unavailableText: "Ce guide n'est pas disponible pour le moment. Contactez votre hôte.",
    madeWith: "Créé avec Welkit",
  },
  it: {
    welcomeGuide: "Guida di Benvenuto",
    home: "Home",
    more: "Altro",
    sections: "Sezioni",
    openRoute: "Apri il percorso su Google Maps",
    openWaze: "Apri in Waze",
    call: "Chiama",
    whatsapp: "WhatsApp",
    email: "E-mail",
    website: "Sito web",
    network: "Rete",
    password: "Password",
    copy: "Copia",
    copied: "Copiato!",
    contact: "Contatto",
    address: "Indirizzo",
    viewOnMap: "Vedi sulla mappa",
    scanOnline: "Apri la versione online",
    scanRoute: "Percorso fino all'alloggio",
    page: "Pagina",
    unavailableTitle: "Guida non disponibile",
    unavailableText: "Questa guida non è disponibile al momento. Contatta il tuo host.",
    madeWith: "Realizzato con Welkit",
  },
} satisfies Record<Locale, Record<string, string>>;

export type UIStrings = (typeof UI)["pt"];
export function ui(locale: Locale): UIStrings {
  return UI[locale] ?? UI.pt;
}

/** Lê um campo traduzido com fallback para o idioma padrão e depois PT. */
export function tr<T extends Record<string, string | undefined>>(
  content: Partial<Record<Locale, T>> | null | undefined,
  locale: Locale,
  field: keyof T,
  fallback: Locale = "pt",
): string {
  const v = content?.[locale]?.[field];
  if (v && String(v).trim()) return String(v);
  const f = content?.[fallback]?.[field] ?? content?.pt?.[field];
  return f ? String(f) : "";
}
