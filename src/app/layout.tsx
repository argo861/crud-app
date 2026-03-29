import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "crud-app",
  description: "Lightweight contact CRM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
