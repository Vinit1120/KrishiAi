import React from 'react';
import { motion } from 'motion/react';
import { Globe, Sun, Moon, Menu, X } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface NavbarProps {
  scrolled: boolean;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
  language: string;
  setLanguage: (lang: string) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onLoginClick: () => void;
  LANGUAGES: string[];
}

export default function Navbar({ 
  scrolled, isMenuOpen, setIsMenuOpen, language, setLanguage, 
  isDarkMode, toggleDarkMode, onLoginClick, LANGUAGES 
}: NavbarProps) {
  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-white/20">
              <img 
                src="/logo.png" 
                alt="KhetSaathiAi Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {getTranslation(language, 'siteName')}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <a href="#home" className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors">{getTranslation(language, 'home')}</a>
            <a href="#features" className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors">{getTranslation(language, 'features')}</a>
            <a href="#services" className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors">{getTranslation(language, 'services')}</a>
            <a href="#about" className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors">{getTranslation(language, 'about')}</a>
            <a href="#contact" className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors">{getTranslation(language, 'contact')}</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="appearance-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-1.5 pl-7 pr-6 rounded-full text-xs font-medium focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer transition-all"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {lang.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4" />}
            </button>

            <button 
              onClick={onLoginClick}
              className="text-sm font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors"
            >
              {getTranslation(language, 'login')}
            </button>
            <button 
              onClick={onLoginClick}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-medium shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:-translate-y-0.5 transition-all"
            >
              {getTranslation(language, 'getStarted')}
            </button>
          </div>

          <button 
            className="md:hidden p-2 text-slate-600 dark:text-slate-300"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-full left-0 w-full bg-white dark:bg-slate-900 shadow-xl border-t border-slate-100 dark:border-slate-800 py-4 px-4 flex flex-col gap-4"
        >
          <a href="#home" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg">{getTranslation(language, 'home')}</a>
          <a href="#features" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg">{getTranslation(language, 'features')}</a>
          <a href="#services" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg">{getTranslation(language, 'services')}</a>
          <a href="#about" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg">{getTranslation(language, 'about')}</a>
          <a href="#contact" onClick={() => setIsMenuOpen(false)} className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg">{getTranslation(language, 'contact')}</a>
          <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
          
          <div className="flex items-center justify-between px-4 py-2">
            <span className="text-sm font-medium">{getTranslation(language, isDarkMode ? 'lightMode' : 'darkMode')}</span>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between px-4 py-2">
            <span className="text-sm font-medium">{getTranslation(language, 'navLanguage')}</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-1.5 px-3 rounded-lg text-xs font-medium"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>{lang.split(' ')[0]}</option>
              ))}
            </select>
          </div>

          <button onClick={onLoginClick} className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg font-medium">{getTranslation(language, 'login')}</button>
          <button onClick={onLoginClick} className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium text-center">{getTranslation(language, 'getStarted')}</button>
        </motion.div>
      )}
    </nav>
  );
}
