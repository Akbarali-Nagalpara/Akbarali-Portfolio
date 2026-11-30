import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import './globals.css';
import SmoothScroll from '@/components/providers/SmoothScroll';
import Header from '@/components/sections/Header';
import Footer from '@/components/sections/Footer';
import Cursor from '@/components/ui/Cursor';
import Preloader from '@/components/ui/Preloader';
import CommandPalette from '@/components/ui/CommandPalette';
import StatusBar from '@/components/ui/StatusBar';
import { site } from '@/lib/data';

// next/font self-hosts + preloads fonts and sets size-adjust fallbacks (no CLS)
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif-accent', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.name}` },
  description: site.intro,
  icons: { icon: '/favicon.svg' },
  openGraph: { title: site.name, description: site.intro, images: ['/profile.jpg'], type: 'website' },
};

export const viewport: Viewport = { themeColor: '#0b0a09' };

// Before first paint: apply the saved theme (dark by default, no flash) and skip the intro on repeat visits
const themeScript = `(function(){var d=document.documentElement;try{if(localStorage.getItem('theme')==='light')d.dataset.theme='light'}catch(e){}try{if(sessionStorage.getItem('booted'))d.classList.add('booted');sessionStorage.setItem('booted','1')}catch(e){d.classList.add('booted')}setTimeout(function(){d.classList.add('booted')},1800)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="md:pb-7">
        <Preloader />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] btn btn-primary btn-sm">Skip to content</a>
        <SmoothScroll>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CommandPalette />
          <StatusBar />
          <Cursor />
        </SmoothScroll>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
