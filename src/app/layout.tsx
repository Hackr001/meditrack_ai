import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import PwaInstallBanner from '@/components/PwaInstallBanner';
import Link from 'next/link';
import { Shield, Heart, BellRing, Bot, Sparkles } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MediTrack AI – Smart Medicine Management Platform',
  description: 'Smart medicine management, inventory tracking, prescription OCR scanner, mobile reminders, and AI health chatbot.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#0d9488',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className={`${inter.className} min-h-screen flex flex-col bg-slate-50 text-navy-900`}>
        <PwaInstallBanner />
        <Navbar />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        <footer className="bg-white border-t border-slate-200 mt-auto py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
                  M+
                </div>
                <span className="font-semibold text-sm text-navy-900">
                  MediTrack AI
                </span>
                <span className="text-xs text-navy-400">
                  © 2026 Smart Healthcare Systems. All rights reserved.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-navy-500">
                <Link href="/info" className="hover:text-brand-600 transition-colors">
                  Drug Reference
                </Link>
                <Link href="/scanner" className="hover:text-brand-600 transition-colors">
                  Prescription OCR
                </Link>
                <Link href="/reminders" className="hover:text-brand-600 transition-colors">
                  Mobile Push Setup
                </Link>
                <Link href="/chatbot" className="hover:text-brand-600 transition-colors">
                  AI Assistant
                </Link>
                <Link href="/profile" className="hover:text-brand-600 transition-colors">
                  Settings & Keys
                </Link>
              </div>
            </div>

            {/* Crucial Medical Disclaimer */}
            <div className="mt-6 pt-6 border-t border-slate-100 flex items-start gap-3 text-[11px] text-navy-500 bg-slate-50 p-3.5 rounded-xl border">
              <Shield className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-navy-700">Clinical & Medical Safety Notice:</span>{' '}
                MediTrack AI is designed for medication tracking, schedule reminders, and general informational assistance. It does NOT provide medical diagnosis, clinical treatment plans, or emergency intervention. Always consult a licensed physician, pharmacist, or healthcare provider for specific dosage decisions, adverse drug reactions, or symptom changes. In medical emergencies, immediately contact emergency services (911 or your local emergency line).
              </div>
            </div>
          </div>
        </footer>

        {/* Client Service Worker Registration */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(reg) {
                      console.log('MediTrack ServiceWorker registered with scope:', reg.scope);
                    },
                    function(err) {
                      console.log('MediTrack ServiceWorker registration failed:', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
