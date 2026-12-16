import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ATLASEN — Form Follows Attitude", description: "An independent fashion house. Designed with intention. Made to endure.", applicationName: "ATLASEN" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
