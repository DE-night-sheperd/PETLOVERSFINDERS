import { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PLFStoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "petLoversFinders | Safe, Verified Pet Rehoming in South Africa",
  description:
    "South Africa's premier middleman pet rehoming network. Escrow payment security, pre-handover SAVC veterinary vouchers, and zero puppy mills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FBF9F5] text-stone-900 antialiased flex flex-col font-sans selection:bg-brand-500/20 selection:text-brand-900 relative">
        {/* Full-Website Ambient Dog Background Layer (Transparent Vibe) */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.22] sm:opacity-[0.25] scale-100 transition-opacity"
            style={{ backgroundImage: `url('/hero-dog.png')` }}
          />
          {/* Subtle gradient vignette to blend edges cleanly */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#FBF9F5]/40 via-transparent to-[#FBF9F5]/60" />
        </div>

        <SessionProvider>
          <PLFStoreProvider>
            {/* Trust & Network Bar */}
            <div className="relative z-10 bg-[#17362C] text-emerald-100 text-[11px] font-medium py-1.5 px-4 text-center border-b border-[#245443] flex items-center justify-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                South African Pet Welfare & Rehoming Network
              </span>
              <span className="hidden sm:inline text-emerald-300/40">•</span>
              <span className="hidden sm:inline">SAVC Certified Veterinary Health Clearances & Escrow Protection</span>
            </div>

            <div className="relative z-10 flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </PLFStoreProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
