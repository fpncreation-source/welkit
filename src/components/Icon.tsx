import {
  Car, Compass, DoorOpen, Heart, Home, Info, KeyRound, MapPin, PawPrint, Phone, ScrollText, Shirt,
  Sparkles, Trash2, UserRound, UtensilsCrossed, WashingMachine, Waves, Wifi, Wind, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Car, Compass, DoorOpen, Heart, Home, Info, KeyRound, MapPin, PawPrint, Phone, ScrollText, Shirt,
  Sparkles, Trash2, UserRound, UtensilsCrossed, WashingMachine, Waves, Wifi, Wind,
};

export const ICON_NAMES = Object.keys(ICONS);

export function SectionIcon({ name, className }: { name?: string | null; className?: string }) {
  const I = (name && ICONS[name]) || Sparkles;
  return <I className={className} aria-hidden />;
}
