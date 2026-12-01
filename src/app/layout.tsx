import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Spectral } from "next/font/google";
import { Providers } from "./providers";
import "@/styles/globals.css";

const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://veridok.vercel.app"),
  title: {
    default: "Veridok — Perícia grafotécnica e documentoscopia",
    template: "%s — Veridok",
  },
  description:
    "Veridok — perícia grafotécnica e documentoscopia. Apoio técnico para advogados, escritórios e pessoas que precisam esclarecer questões sobre assinaturas e documentos.",
  twitter: { card: "summary_large_image" },
};

const THEME_SCRIPT = `try{var p=location.pathname;if((p.indexOf('/client')===0||p.indexOf('/admin')===0)&&!/\/login$|\/register$/.test(p)&&localStorage.getItem('veridok-theme')==='dark'){document.documentElement.dataset.theme='dark'}if((p.indexOf('/client')===0||p.indexOf('/admin')===0)&&!/\/login$|\/register$/.test(p)&&localStorage.getItem('veridok-sidebar')==='collapsed'){document.documentElement.dataset.sidebar='collapsed'}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${spectral.variable} ${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the panels' saved dark theme before the first paint (no light flash on reload). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Pular para o conteúdo
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
