
export const metadata: Metadata = {
  metadataBase: new URL("https://department-hub-two.vercel.app"),

  title: {
    default: "Department Hub",
    template: "%s | Department Hub",
  },

  description: "Кафедраның бірыңғай басқару жүйесі",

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
        width: 1200,
        height: 630,
        alt: "Department Hub",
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
