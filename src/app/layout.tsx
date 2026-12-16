import type { Metadata } from "next";
import { Fredoka, Imperial_Script, Nunito_Sans } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  weight: "500",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-nunito-sans",
  display: "swap",
});

const imperialScript = Imperial_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-imperial-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Papa Noel | Oficina Postal del Polo Norte",
  description:
    "Envía tu carta navideña al Polo Norte y recibe una postal personalizada de Papa Noel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${fredoka.variable} ${nunitoSans.variable} ${imperialScript.variable} min-h-screen antialiased selection:bg-[#88000f]/20 selection:text-[#3d2718]`}
      >
        {children}
      </body>
    </html>
  );
}
