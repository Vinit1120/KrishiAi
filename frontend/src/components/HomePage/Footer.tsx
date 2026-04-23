import React from 'react';
import {MapPin, Phone, Mail } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface FooterProps {
  language: string;
  isDarkMode: boolean;
}

export default function Footer({ language, isDarkMode }: FooterProps) {
  return (
    <footer 
      id="contact" 
      className={`relative overflow-hidden transition-all duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-br from-[#0B1D3A] to-[#020617] text-slate-300' 
          : 'bg-[#F8FAFC] text-slate-600'
      } py-16`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-8 h-8 rounded-lg overflow-hidden shadow-lg border ${isDarkMode ? 'border-white/20' : 'border-slate-200'}`}>
                <img 
                  src="/logo.png" 
                  alt="KhetSaathiAi Logo" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className={`text-2xl font-bold transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-[#0F172A]'}`}>
                {getTranslation(language, 'siteName')}
              </span>
            </div>
            <p className={`mb-6 transition-colors duration-300 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {getTranslation(language, 'footerDesc')}
            </p>
          </div>

          <div>
            <h4 className={`font-bold mb-6 transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-[#0F172A]'}`}>
              {getTranslation(language, 'footerLinksTitle')}
            </h4>
            <ul className="space-y-3">
              <li><a href="#home" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'home')}</a></li>
              <li><a href="#features" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'features')}</a></li>
              <li><a href="#services" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'services')}</a></li>
              <li><a href="#about" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'aboutUs')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className={`font-bold mb-6 transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-[#0F172A]'}`}>
              {getTranslation(language, 'footerLegalTitle')}
            </h4>
            <ul className="space-y-3">
              <li><a href="#" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'privacyPolicy')}</a></li>
              <li><a href="#" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'termsOfService')}</a></li>
              <li><a href="#" className={`transition-colors duration-300 ${isDarkMode ? 'hover:text-green-400' : 'hover:text-green-600'}`}>{getTranslation(language, 'cookiePolicy')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className={`font-bold mb-6 transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-[#0F172A]'}`}>
              {getTranslation(language, 'footerContactTitle')}
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className={`w-5 h-5 shrink-0 mt-0.5 transition-colors duration-300 ${isDarkMode ? 'text-[#39FF14]' : 'text-green-700'}`} />
                <span className="transition-colors duration-300">{getTranslation(language, 'footerRemote')}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className={`w-5 h-5 shrink-0 transition-colors duration-300 ${isDarkMode ? 'text-[#39FF14]' : 'text-green-700'}`} />
                <span className="transition-colors duration-300">1234567890</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className={`w-5 h-5 shrink-0 transition-colors duration-300 ${isDarkMode ? 'text-[#39FF14]' : 'text-green-700'}`} />
                <span className="transition-colors duration-300">sample@sample.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={`border-t pt-8 text-center text-sm transition-all duration-300 ${isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
          <p>&copy; {new Date().getFullYear()} KhetSaathiAi. All rights reserved.</p>
        </div>
      </div>

      {/* Subtle decorative elements for dark mode */}
      {isDarkMode && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
      )}
    </footer>
  );
}
