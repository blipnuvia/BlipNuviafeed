import './globals.css';
import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'BlipNuvia',
  description: 'Where every scroll sparks something new.',
  openGraph: {
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [
      {
        url: 'https://bolt.new/static/og_default.png',
      },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAF9F6',
};

// Runs before the first paint so there is no white flash. Light unless Dark was picked;
// the phone's own dark mode is deliberately ignored.
const appearanceScript = `(function () {
  var mode = 'light';
  try {
    if (localStorage.getItem('blipnuvia_appearance') === 'dark') mode = 'dark';
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', mode);
  if (mode === 'dark') {
    document.addEventListener('DOMContentLoaded', function () {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#061614');
    });
  }
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceScript }} />
      </head>
      <body className="min-h-dvh w-full overflow-x-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
