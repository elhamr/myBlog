import './globals.css';
import { ReactNode } from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'وبلاگ ساده',
    template: '%s | وبلاگ ساده'
  },
  description: 'یک وبلاگ ساده با Next.js و DummyJSON API',
  keywords: ['وبلاگ', 'پست', 'مقالات', 'Next.js', 'TypeScript'],
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-gray-50 min-h-screen flex flex-col">
        <header className="bg-blue-600 text-white shadow-lg">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">
                <a href="/" className="hover:text-blue-200 transition-colors">
                وبلاگ من
                </a>
              </h1>
              <nav>
                <a 
                  href="/" 
                  className="hover:text-blue-200 transition-colors px-3 py-2 rounded-md text-sm font-medium"
                >
                  صفحه اصلی
                </a>
              </nav>
            </div>
          </div>
        </header>
        
        <main className="flex-grow">
          {children}
        </main>
        
        <footer className="bg-gray-800 text-white mt-12">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <p className="text-lg font-semibold mb-2">
                © {new Date().getFullYear()} وبلاگ من
              </p>
              <p className="text-gray-400 text-sm">
ساخته شده توسط الهام روانبخش
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}