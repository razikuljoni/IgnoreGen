import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ignoregen.vercel.app'),
  title: {
    default: 'IgnoreGen | Fast, Custom & AI-Powered .gitignore Generator',
    template: '%s | IgnoreGen',
  },
  description:
    'Generate custom, production-ready .gitignore files for 65+ languages, frameworks, operating systems, and IDEs. Powered by AI stack detection, syntax highlighting, instant copy, and preset sync.',
  keywords: [
    '.gitignore generator',
    'gitignore generator',
    'git ignore builder',
    'git developer tools',
    'create gitignore',
    'ai gitignore generator',
    'node gitignore',
    'python gitignore',
    'react gitignore',
    'vscode gitignore',
    'ignoregen',
    'ignoregen vercel',
    'MD Razikul Islam Joni',
  ],
  authors: [{ name: 'MD Razikul Islam Joni', url: 'https://github.com/razikuljoni' }],
  creator: 'MD Razikul Islam Joni',
  publisher: 'MD Razikul Islam Joni',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://ignoregen.vercel.app',
  },
  openGraph: {
    title: 'IgnoreGen | Fast, Custom & AI-Powered .gitignore Generator',
    description:
      'Generate custom, production-ready .gitignore files for 65+ languages, frameworks, operating systems, and IDEs with AI stack detection.',
    url: 'https://ignoregen.vercel.app',
    siteName: 'IgnoreGen',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'IgnoreGen - Fast & Custom .gitignore Generator',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IgnoreGen | Fast, Custom & AI-Powered .gitignore Generator',
    description:
      'Generate custom, production-ready .gitignore files for 65+ languages, frameworks, OS, and IDEs with AI stack detection.',
    images: ['/og-image.png'],
    creator: '@razikuljoni',
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/icon.png', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f0f' },
  ],
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'IgnoreGen',
  alternateName: '.gitignore Generator',
  operatingSystem: 'All',
  applicationCategory: 'DeveloperApplication',
  url: 'https://ignoregen.vercel.app',
  author: {
    '@type': 'Person',
    name: 'MD Razikul Islam Joni',
    url: 'https://github.com/razikuljoni',
  },
  description:
    'Free online .gitignore generator supporting 65+ programming languages, frameworks, IDEs, and operating systems with AI stack analyzer.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var stored = localStorage.getItem('gitignore_generator_preferences');
                var prefs = stored ? JSON.parse(stored) : {};
                var theme = prefs.theme || 'system';
                var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                } else {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                }
              } catch (e) {}
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
