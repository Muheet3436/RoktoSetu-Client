import { Suspense } from "react";
import "./globals.css";
import { Manrope } from "next/font/google";
import { DashboardAwareNavbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import { Toaster } from "sonner";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata = {
  title: "RoktoSetu | Connecting Lives. Inspiring Hope.",
  description: "RoktoSetu connects blood donors with patients in need across Bangladesh — find donors, post donation requests, and fund lifesaving support.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <Suspense fallback={null}><DashboardAwareNavbar /></Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <Chatbot />
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
