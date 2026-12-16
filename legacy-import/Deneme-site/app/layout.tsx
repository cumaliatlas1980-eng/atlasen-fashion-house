import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://atlasen-studio-atlasen.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ATLASEN — Form Follows Attitude",
    template: "%s | ATLASEN"
  },
  description: "ATLASEN; çağdaş klasik ile modern sokak kültürünü birleştiren, özgün tasarım ve ürün geliştirme odaklı bağımsız moda evi.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "ATLASEN — Form Follows Attitude",
    description: "The art of contrast. Contemporary classic, refined street culture and original design.",
    url: siteUrl,
    siteName: "ATLASEN",
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: "https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg",
        width: 1536,
        height: 1024,
        alt: "ATLASEN Collection 001 fashion campaign"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "ATLASEN — Form Follows Attitude",
    description: "The art of contrast. Contemporary classic and refined street culture.",
    images: ["https://cdn.creativeclaw.co/u/f54c0952/images/71af7400-b9bf-4156-ab43-7a1566e0d7fd.jpg"]
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" }
    ],
    apple: "/icon.svg"
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
