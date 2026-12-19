import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { PantryProvider } from "@/context/PantryContext";
import Navbar from "@/components/Navbar";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-sans" });
const stamp = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-stamp" });

export const metadata = {
  title: "PantryPal: eat it before it expires",
  description: "Track what is in your kitchen and get AI recipes for the food that is about to expire.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${stamp.variable}`}>
      <body className="min-h-screen font-sans">
        <PantryProvider>
          <Navbar />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </PantryProvider>
      </body>
    </html>
  );
}
