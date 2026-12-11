import type { Metadata } from "next";
import { Edu_VIC_WA_NT_Hand, Imperial_Script } from "next/font/google";
import "./globals.css";

const eduVic = Edu_VIC_WA_NT_Hand({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-edu-vic",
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
        className={`${eduVic.variable} ${imperialScript.variable} min-h-screen antialiased selection:bg-[#88000f]/20 selection:text-[#3d2718]`}
      >
        {children}
      </body>
    </html>
  );
}
