import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AfriQuest To-Do",
  description: "Simple to-do lists with your own account.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
