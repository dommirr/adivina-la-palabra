import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { InlineScript } from "@/components/inline-script";
import { ThemeToggle } from "@/components/theme-toggle";
import { THEME_SCRIPT } from "@/lib/theme";
import { Providers } from "./providers";
import "./globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const title = Fraunces({ variable: "--font-title", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Adivina la palabra",
  description: "Juego de adivinar palabras para dos jugadores en remoto.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${body.variable} ${title.variable} h-full antialiased`}>
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-full font-sans">
        <ThemeToggle />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
