import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arena Fácil",
  description:
    "Disponibilidade real, horários claros e uma operação organizada para espaços esportivos.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>
        <a className="skip-link" href="#main-content">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
