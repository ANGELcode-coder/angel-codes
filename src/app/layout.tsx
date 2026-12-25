import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers";
import { SiteBackground } from "@/components/layout/SiteBackground";
import {
  SITE_URL,
  SITE_NAME,
  AUTHOR_NAME,
  DEV_TO_URL,
  GITHUB_URL,
  LINKEDIN_URL,
} from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${SITE_NAME} | ${AUTHOR_NAME} - Software Engineer & Full-Stack Developer`,
  description:
    "Computer Engineering graduate and software engineer building practical digital products, including full-stack and MERN development, fintech and digital financial services, APIs, databases, and open-source tools.",
  keywords: [
    "Angel Zee Ngoh",
    "Angel Codes",
    "Software Engineer",
    "Full-Stack Developer",
    "React",
    "MERN Stack",
    "MongoDB",
    "Express.js",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "Fintech",
    "Digital Identity",
    "Open Source",
    "Yaounde Cameroon",
    "Portfolio",
  ],
  authors: [{ name: AUTHOR_NAME }],
  creator: AUTHOR_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${AUTHOR_NAME}`,
    description:
      "Software engineer building practical digital products: full-stack, fintech, APIs and open-source tools.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${AUTHOR_NAME}`,
    description:
      "Software engineer building practical digital products: full-stack, fintech, APIs and open-source tools.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: AUTHOR_NAME,
  url: SITE_URL,
  jobTitle: "Software Engineer & Full-Stack Developer",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Yaoundé",
    addressCountry: "CM",
  },
  email: "ngohangelzee@gmail.com",
  sameAs: [GITHUB_URL, LINKEDIN_URL, DEV_TO_URL],
};

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'dark' ? 'dark' : 'light';
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="icon" href="/brand/angel-codes-emblem.png" type="image/png" />
        <link
          rel="alternate"
          type="application/atom+xml"
          title="Angel Codes Blog"
          href="/feed.xml"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased bg-background text-foreground">
        <SiteBackground />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
