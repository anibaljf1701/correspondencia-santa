import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Oficina Postal del Polo Norte",
  description:
    "Envía tu carta navideña al Polo Norte y recibe una postal personalizada de Santa Claus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased selection:bg-[#87acc5]/40 selection:text-[#1e2e38]">
        {children}
      </body>
    </html>
  );
}
