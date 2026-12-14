import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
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
    <html lang="es" className={`${body.variable} ${title.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
