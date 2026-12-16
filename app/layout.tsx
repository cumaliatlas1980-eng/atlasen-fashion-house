import type { Metadata } from "next";
import "./globals.css";
import CookieConsent from "./components/CookieConsent";
export const metadata: Metadata = {
 title: "ATLASEN — Independent Fashion House",
 description: "Considered clothing, architectural form and expressive detail. Discover ATLASEN Collection 001.",
 applicationName: "ATLASEN",
 openGraph: { title: "ATLASEN — Form Follows Attitude", description: "An independent fashion house. Designed with intention. Made to endure.", type: "website" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="tr"><body>{children}<CookieConsent /></body></html>;
}
