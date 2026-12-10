import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Welkit — guias de boas-vindas para hospedagens", template: "%s · Welkit" },
  description:
    "Crie o manual do hóspede da sua casa, pousada ou hotel em 5 idiomas, com sua marca. Exporte em PDF ou compartilhe um link online.",
};

export const viewport: Viewport = { themeColor: "#1f4e5f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
