import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExplorePage } from './pages/ExplorePage.tsx';
import { ToolDetailPage } from './pages/ToolDetailPage.tsx';
import { PathsPage } from './pages/PathsPage.tsx';
import { PromptsPage } from './pages/PromptsPage.tsx';
import { ComparePage } from './pages/ComparePage.tsx';
import { MentorPage } from './pages/MentorPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

function RouterView() {
  const { route } = useApp();

  if (route === '/explore') return <ExplorePage />;
  if (route === '/paths') return <PathsPage />;
  if (route === '/prompts') return <PromptsPage />;
  if (route === '/compare') return <ComparePage />;
  if (route === '/mentor') return <MentorPage />;
  if (route === '/dashboard') return <DashboardPage />;
  if (route === '/admin') return <AdminPage />;
  if (route.startsWith('/tools/')) {
    const slug = decodeURIComponent(route.slice('/tools/'.length));
    return <ToolDetailPage slug={slug} />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <AppProvider>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#090B10] dark:text-slate-100">
        <Navbar />
        <main className="flex-1">
          <RouterView />
        </main>
        <Footer />
        <AuthModal />
      </div>
    </AppProvider>
  );
}
