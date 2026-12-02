import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://department-hub-two.vercel.app"),
  title: {
    default: "Department Hub",
    template: "%s | Department Hub",
  },
  description: "Кафедраның бірыңғай басқару жүйесі",
  icons: {
    icon: "/og-image.jpg",
    apple: "/og-image.jpg",
  },
  openGraph: {
    title: "Department Hub",
    description: "Кафедраның бірыңғай басқару жүйесі",
    url: "https://department-hub-two.vercel.app",
    siteName: "Department Hub",
    locale: "kk_KZ",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        alt: "Department Hub эмблемасы",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Department Hub",
    description: "Кафедраның бірыңғай басқару жүйесі",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="kk">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}