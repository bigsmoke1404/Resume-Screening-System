import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "TalentLens AI",
    template: "%s | TalentLens AI",
  },
  description:
    "AI-powered resume screening and candidate ranking platform for modern recruitment teams.",
  keywords: ["AI recruiting", "resume screening", "candidate ranking", "HR technology", "ATS"],
  authors: [{ name: "TalentLens Team" }],
  openGraph: {
    type: "website",
    title: "TalentLens AI",
    description: "AI Resume Screening & Candidate Ranking Platform",
    siteName: "TalentLens AI",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
