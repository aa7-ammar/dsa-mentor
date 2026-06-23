import type { Metadata } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

// Display: Archivo — a heavy, slightly technical grotesk for oversized editorial
// headlines. Body: Inter. Utility/data: JetBrains Mono for the parenthetical codes.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // TODO: change to your deployed URL once live on Vercel.
  metadataBase: new URL("https://dsa-mentor.vercel.app"),
  title: "DSA Mentor — Your practice, measured",
  description:
    "An AI coach that scores your data-structures-and-algorithms mastery, finds your weak topics, and turns your grind into a plan.",
  keywords: ["DSA", "LeetCode", "AI tutor", "study plan", "algorithms"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${archivo.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
