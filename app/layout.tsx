import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP Schema Generator",
  description: "Visual Model Context Protocol tool definition builder.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}