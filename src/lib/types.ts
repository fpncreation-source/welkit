import type { Locale } from "./i18n";
import type { SectionKind } from "./sections";

export type LocalizedText<T> = Partial<Record<Locale, T>>;
export type TranslationMeta = Partial<Record<Locale, "auto" | "manual">>;

export interface Contact {
  name?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  instagram?: string;
  /** Horário de atendimento do WhatsApp (HH:MM, America/Fortaleza) */
  hours_start?: string;
  hours_end?: string;
  /** Dias com atendimento: dígitos 0=dom … 6=sáb, ex. "123456" */
  hours_days?: string;
}

export interface Plan {
  key: string;
  name: string;
  max_guides: number;
  price_pdf_cents: number;
  price_online_cents: number;
  sort: number;
}

export interface Company {
  id: string;
  name: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  contact: Contact;
  trial_ends_at: string;
  plan_key: string | null;
  modality: "pdf" | "online" | null;
  subscription_status: string | null;
  mp_preapproval_id: string | null;
  mp_payer_email: string | null;
  properties: number | null;
  paid_until: string | null;
  created_at: string;
}

export interface Guide {
  id: string;
  company_id: string;
  slug: string;
  name: string;
  status: "draft" | "published";
  cover_url: string | null;
  show_logo: boolean;
  show_cover_photo: boolean;
  use_company_colors: boolean;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  contact: Contact;
  address: string | null;
  maps_url: string | null;
  default_locale: Locale;
  content: LocalizedText<{ subtitle?: string }>;
  translation_meta: TranslationMeta;
  created_at: string;
  updated_at: string;
}

export interface Section {
  id: string;
  guide_id: string;
  kind: SectionKind;
  position: number;
  icon: string | null;
  visible: boolean;
  image_url: string | null;
  data: Record<string, string>;
  content: LocalizedText<{ title?: string; body?: string }>;
  translation_meta: TranslationMeta;
}

export interface Item {
  id: string;
  section_id: string;
  position: number;
  image_url: string | null;
  phone: string | null;
  url: string | null;
  address: string | null;
  price: string | null;
  content: LocalizedText<{ title?: string; description?: string }>;
  translation_meta: TranslationMeta;
}

export type SectionWithItems = Section & { items: Item[] };
