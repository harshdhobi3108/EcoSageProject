
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from "@clerk/nextjs";
import { CartProvider } from "@/context/cartContext";
import { WishlistProvider } from "@/context/wishlist-context";
import { LayoutShell } from "@/components/layout-shell";
import "leaflet/dist/leaflet.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000/"),
  title: "EcoSage - AI-Powered Sustainable E-Commerce",
  description:
    "Discover eco-friendly products with AI-powered recommendations. Shop sustainable, live responsibly.",
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "EcoSage - AI-Powered Sustainable E-Commerce",
    description:
      "Discover eco-friendly products with AI-powered recommendations. Shop sustainable, live responsibly.",
    url: "http://localhost:3000/",
    siteName: "EcoSage",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "EcoSage Logo",
      },
    ],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <CartProvider>
        <WishlistProvider>
          <html lang="en" className={inter.variable}>
            <body
              className={`${inter.className} min-h-screen bg-background text-foreground antialiased`}
            >
              <LayoutShell>{children}</LayoutShell>

              <Toaster
                position="bottom-right"
                offset={24}
                visibleToasts={3}
                toastOptions={{
                  duration: 4000,
                }}
              />
            </body>
          </html>
        </WishlistProvider>
      </CartProvider>
    </ClerkProvider>
  );
}
