import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: { default: "Dulces Sueños | Tienda para bebé en Huaral", template: "%s | Dulces Sueños" },
  description: "Ropa, accesorios y productos para bebé en Huaral, Lima. Calidad, ternura y todo lo que tu pequeño necesita.",
  metadataBase: new URL(process.env.AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  openGraph: { title: "Dulces Sueños", description: "Tienda especializada en productos para bebé en Huaral, Perú", type: "website", locale: "es_PE" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${nunito.variable} font-sans min-h-screen bg-brand-cream`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
