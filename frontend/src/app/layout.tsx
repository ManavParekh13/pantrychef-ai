'use client';

import React, { useState } from 'react';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { PantryProvider } from '../context/PantryContext';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';
import { MobileNav } from '../components/layout/MobileNav';
import { usePathname } from 'next/navigation';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>PantryChef AI — Turn What You Have Into What You'll Love</title>
        <meta
          name="description"
          content="AI-powered kitchen decision-support and personalized recipe recommendation platform minimizing food waste."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
        <AuthProvider>
          <PantryProvider>
            <AppShell>{children}</AppShell>
          </PantryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLanding = pathname === '/';
  const isAuth = pathname === '/login' || pathname === '/register' || pathname === '/onboarding';

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar onToggleSidebar={!isLanding && !isAuth ? () => setSidebarOpen(!sidebarOpen) : undefined} />

      <div className="flex flex-1">
        {!isLanding && !isAuth && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        <main
          className={`flex-1 transition-all duration-200 ${
            !isLanding && !isAuth ? 'lg:pl-64 pb-20 lg:pb-8' : ''
          }`}
        >
          {children}
        </main>
      </div>

      {!isLanding && !isAuth && <MobileNav />}
    </div>
  );
}
