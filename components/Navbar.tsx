'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';

interface NavbarProps {
  historyCount: number;
}

export function Navbar({ historyCount }: NavbarProps) {
  const { darkMode, toggleDarkMode } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${darkMode
      ? 'glass-navbar border-b border-slate-800/50'
      : 'glass-navbar border-b border-slate-200/80'
      }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center cursor-pointer group"
            aria-label="Go to homepage"
          >
            <div className={`p-2 rounded-xl mr-3 transition-all duration-300 group-hover:scale-105 ${darkMode
              ? 'bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/25'
              : 'bg-gradient-to-tr from-blue-600 to-blue-500 shadow-lg shadow-blue-500/25'
              }`}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className={`font-bold text-xl tracking-tight transition-colors ${darkMode ? 'text-white' : 'text-slate-900'
              }`}>
              Video<span className={darkMode ? 'text-indigo-400' : 'text-blue-600'}>2Prompt</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <Link
              href="/history"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${pathname === '/history'
                ? (darkMode
                  ? 'text-white bg-slate-800'
                  : 'text-slate-900 bg-slate-200/80')
                : (darkMode
                  ? 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')
                }`}
              aria-label={`View History${historyCount > 0 ? `, ${historyCount} items` : ''}`}
              aria-current={pathname === '/history' ? 'page' : undefined}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              History
              {historyCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${darkMode
                  ? 'bg-indigo-500 text-white'
                  : 'bg-blue-600 text-white'
                  }`} aria-hidden="true">
                  {historyCount}
                </span>
              )}
            </Link>

            <Link
              href="/image-to-prompt"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${pathname === '/image-to-prompt'
                ? (darkMode
                  ? 'text-white bg-violet-600'
                  : 'text-white bg-violet-600')
                : (darkMode
                  ? 'text-violet-400 hover:text-white hover:bg-violet-600/20'
                  : 'text-violet-600 hover:text-violet-700 hover:bg-violet-50')
                }`}
              aria-label="Image To Prompt"
              aria-current={pathname === '/image-to-prompt' ? 'page' : undefined}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Image To Prompt
            </Link>

            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`ml-2 p-2.5 rounded-xl transition-all duration-300 theme-toggle ${darkMode
                ? 'text-slate-400 hover:text-amber-400 hover:bg-slate-800'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <svg className="w-5 h-5 transition-transform duration-300 hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 transition-transform duration-300 hover:-rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={toggleDarkMode}
              className={`p-2.5 rounded-xl transition-all duration-300 ${darkMode
                ? 'text-slate-400 hover:text-amber-400'
                : 'text-slate-500 hover:text-slate-900'
                }`}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl transition-all duration-300 ${darkMode
                ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <div
          id="mobile-menu"
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${mobileMenuOpen ? 'max-h-72 opacity-100 pb-4' : 'max-h-0 opacity-0'
            }`}
          aria-hidden={!mobileMenuOpen}
        >
          <div className={`flex flex-col gap-1 pt-3 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'
            }`}>
            <Link
              href="/"
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.98] ${pathname === '/'
                ? (darkMode ? 'text-white bg-slate-800' : 'text-slate-900 bg-slate-200/80')
                : (darkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800/50 active:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200')
                }`}
              aria-current={pathname === '/' ? 'page' : undefined}
            >
              Home
            </Link>
            <Link
              href="/history"
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-between active:scale-[0.98] ${pathname === '/history'
                ? (darkMode ? 'text-white bg-slate-800' : 'text-slate-900 bg-slate-200/80')
                : (darkMode ? 'text-slate-400 hover:text-white hover:bg-slate-800/50 active:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200')
                }`}
              aria-current={pathname === '/history' ? 'page' : undefined}
            >
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                History
              </span>
              {historyCount > 0 && (
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${darkMode ? 'bg-indigo-500 text-white' : 'bg-blue-600 text-white'
                  }`}>
                  {historyCount}
                </span>
              )}
            </Link>
            <Link
              href="/image-to-prompt"
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 active:scale-[0.98] ${pathname === '/image-to-prompt'
                ? (darkMode ? 'text-white bg-violet-600' : 'text-white bg-violet-600')
                : (darkMode ? 'text-violet-400 hover:text-white hover:bg-violet-600/20 active:bg-violet-600/30' : 'text-violet-600 hover:text-violet-700 hover:bg-violet-50 active:bg-violet-100')
                }`}
              aria-current={pathname === '/image-to-prompt' ? 'page' : undefined}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Image To Prompt
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
