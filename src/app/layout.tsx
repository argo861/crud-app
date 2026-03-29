import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "crud-app — Contact CRM",
  description: "Lightweight personal contact CRM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
