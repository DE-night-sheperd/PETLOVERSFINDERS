import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "petLoversFinders — Safe dog rehoming across South Africa",
    template: "%s · petLoversFinders",
  },
  description:
    "petLoversFinders (PLF) is South Africa's trusted middleman for dog rehoming: verified listings, escrow-protected adoption fees and vet clearance before handover.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-ZA">
      <body className="flex min-h-screen flex-col bg-cream-50 text-forest-900 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
