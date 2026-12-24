import type { Metadata } from "next";
import { Figtree, IBM_Plex_Mono } from "next/font/google";
import { StarsBackground } from "@/components/StarsBackground";
import { SocialSidebar } from "@/components/SocialSidebar";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Hamza El Belghiti | Data & AI Engineer",
  description:
    "Data & AI Engineer in Toulouse, France. I build data pipelines, AI systems, and dashboards that drive real business decisions.",
  metadataBase: new URL("https://hamagistral.dev"),
  openGraph: {
    title: "Hamza El Belghiti | Data & AI Engineer",
    description:
      "Data & AI Engineer in Toulouse, France. I build data pipelines, AI systems, and dashboards.",
    url: "https://hamagistral.dev",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
    shortcut: "/favicon/favicon.ico",
  },
};

const themeInit = `(function(){try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.setAttribute("data-theme","light");}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <StarsBackground />
        <SocialSidebar />
        {children}
      </body>
    </html>
  );
}
