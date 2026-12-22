import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eventide — Event Discovery & Ticketing",
  description:
    "Browse local events, reserve verified seats, and manage ticket check-ins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
