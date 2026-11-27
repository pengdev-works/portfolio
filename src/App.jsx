import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Credentials from './components/Credentials';
import Services from './components/Services';
import Timeline from './components/Timeline';
import Process from './components/Process';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import { getPortfolioState, isAdminLoggedIn, fetchPortfolioFromServer } from './utils/portfolioStore';

const SECTION_IDS = [
  'home', 'about', 'projects', 'skills',
  'journey', 'credentials', 'services', 'process', 'contact',
];

function checkIsAdminPath() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export default function App() {
  const [isLoading, setIsLoading] = useState(() => !checkIsAdminPath());
  const [activeSection, setActiveSection] = useState('home');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  // Separate /admin path routing
  const [isAdminRoute, setIsAdminRoute] = useState(() => checkIsAdminPath());
  const [isAuthenticated, setIsAuthenticated] = useState(() => isAdminLoggedIn());
  const [adminAlert, setAdminAlert] = useState('');
  const [portfolio, setPortfolio] = useState(() => getPortfolioState());

  // Light / Dark theme state (defaults to light Gray & White)
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  // Load live data from Neon PostgreSQL & listen to store updates / browser navigation
  useEffect(() => {
    fetchPortfolioFromServer().then((res) => {
      if (res?.data) setPortfolio(res.data);
    });

    const syncStore = () => setPortfolio(getPortfolioState());
    const syncRoute = () => {
      setIsAdminRoute(checkIsAdminPath());
      fetchPortfolioFromServer().then((res) => {
        if (res?.data) setPortfolio(res.data);
      });
    };

    window.addEventListener('portfolio-store-updated', syncStore);
    window.addEventListener('storage', syncStore);
    window.addEventListener('popstate', syncRoute);

    return () => {
      window.removeEventListener('portfolio-store-updated', syncStore);
      window.removeEventListener('storage', syncStore);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const navigateToPortfolio = () => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
    setPortfolio(getPortfolioState());
    window.scrollTo(0, 0);
  };

  // Prevent automatic browser scroll jumping on reload
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (!isAdminRoute && (!window.location.hash || window.location.hash === '#home')) {
      window.scrollTo(0, 0);
    }
  }, [isAdminRoute]);

  // Lock body scroll while preloader is active
  useEffect(() => {
    if (isLoading && !isAdminRoute) {
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isLoading, isAdminRoute]);

  // Scroll Spy & Back-to-Top
  useEffect(() => {
    if (isAdminRoute) return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      setShowScrollTop(window.scrollY > 600);

      for (const sectionId of SECTION_IDS) {
        const el = document.getElementById(sectionId);
        if (el) {
          const { offsetTop, offsetHeight } = el;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isAdminRoute]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  if (isAdminRoute) {
    if (!isAuthenticated) {
      return (
        <AdminLogin
          notice={adminAlert}
          onClearNotice={() => setAdminAlert('')}
          onSuccess={() => {
            setAdminAlert('Signed in successfully. Welcome back!');
            setIsAuthenticated(true);
          }}
          onBackToSite={navigateToPortfolio}
        />
      );
    }
    return (
      <AdminDashboard
        theme={theme}
        toggleTheme={toggleTheme}
        initialNotice={adminAlert}
        onClearNotice={() => setAdminAlert('')}
        onBackToSite={navigateToPortfolio}
        onLogout={() => {
          setAdminAlert('You have been logged out safely.');
          setIsAuthenticated(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 antialiased overflow-x-hidden">
      {/* Initial Preloader */}
      <AnimatePresence mode="wait">
        {isLoading && (
          <Preloader key="app-preloader" onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>

      {/* Sticky Navigation */}
      <Navbar
        activeSection={activeSection}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenResume={() => setIsResumeOpen(true)}
      />

      {/* Page Sections */}
      <main id="main-content">
        <Hero profile={portfolio.profile} onOpenResume={() => setIsResumeOpen(true)} />
        <About about={portfolio.about} profile={portfolio.profile} onOpenResume={() => setIsResumeOpen(true)} />
        <Projects projects={portfolio.projects} />
        <Skills skills={portfolio.skills} />
        <Timeline />
        <Credentials certificates={portfolio.certificates} awards={portfolio.awards} />
        <Services />
        <Process />
        <Contact profile={portfolio.profile} />
      </main>

      <Footer profile={portfolio.profile} onOpenResume={() => setIsResumeOpen(true)} />

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />

      {/* Floating Scroll-to-Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            key="scroll-top"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="fixed bottom-6 right-6 z-50 p-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg shadow-zinc-900/15 transition-colors cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
