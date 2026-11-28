import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ohana Link",
  description: "A home for the links you keep coming back to.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
