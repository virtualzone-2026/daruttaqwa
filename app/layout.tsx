import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  // Menggunakan Nama Institusi dan Tagline Resmi
  title: "Darut Taqwa Banyumas - Generasi Taqwa Yang Mendunia",
  description: "Official Website Pondok Pesantren Darut Taqwa, Alasmalang, Kemranjen, Banyumas. Lembaga pendidikan Islam dengan program unggulan Tahfidz, KMI, dan SMP.",
  metadataBase: new URL("https://daruttaqwabanyumas.com"), //
  openGraph: {
    title: "Darut Taqwa Banyumas",
    description: "Generasi Taqwa Yang Mendunia - Alasmalang, Kemranjen, Banyumas",
    url: "https://daruttaqwabanyumas.com",
    siteName: "Darut Taqwa Banyumas",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body 
        className="antialiased" 
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          minHeight: '100vh',
          // Menggunakan font-inter sebagai standar teks latin
          fontFamily: 'var(--font-inter), sans-serif',
          backgroundColor: 'var(--bg-gray)' // Memastikan background mengikuti tema global
        }}
      >
        <Header />
        
        {/* Main section fleksibel agar footer tetap berada di bawah halaman */}
        <main style={{ flex: 1 }}>
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}