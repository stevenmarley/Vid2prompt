import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import "./globals.css";
import { ClientLayout } from "@/components/ClientLayout";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Video2Prompt - AI Video Analysis & Prompt Generation",
  description:
    "Transform any video into detailed AI prompts for Midjourney, Stable Diffusion, FLUX, Sora, Veo, and more. Powered by Google Gemini AI.",
  keywords: [
    "video to prompt",
    "AI prompt generator",
    "Midjourney",
    "Stable Diffusion",
    "FLUX",
    "Sora",
    "Veo",
    "video analysis",
    "AI video",
    "prompt engineering",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${firaCode.variable}`}>
      <body className="antialiased min-h-screen flex flex-col">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
