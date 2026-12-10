import './globals.css';
import type { Metadata } from 'next';
 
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
 
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#000000] text-white antialiased selection:bg-[#00E5FF]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
