import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, Zap, CloudSun, TrendingUp } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface HeroProps {
  language: string;
  onLoginClick: () => void;
  currentSlide: number;
  currentHeroSlide: number;
  backgroundSlides: string[];
  heroSlides: string[];
}

export default function Hero({ 
  language, onLoginClick, currentSlide, currentHeroSlide, backgroundSlides, heroSlides 
}: HeroProps) {
  return (
    <section id="home" className="relative pt-20 pb-12 lg:pt-32 lg:pb-16 overflow-hidden">
      <div className="absolute inset-0 z-0">
        {backgroundSlides.map((slide, index) => (
          <motion.img 
            key={slide}
            src={slide}
            alt="Indian farm field" 
            initial={{ opacity: 0 }}
            animate={{ opacity: currentSlide === index ? 0.2 : 0 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0 w-full h-full object-cover dark:opacity-10"
            referrerPolicy="no-referrer"
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/80 via-slate-50/95 to-slate-50 dark:from-slate-950/80 dark:via-slate-950/95 dark:to-slate-950" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              {getTranslation(language, 'heroTitleMain')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">{getTranslation(language, 'heroTitleHighlight')}</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              {getTranslation(language, 'heroSubtitleLong')}
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={onLoginClick} className="px-8 py-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:-translate-y-1 transition-all flex items-center gap-2">
                {getTranslation(language, 'heroCTA')} <ChevronRight className="w-5 h-5" />
              </button>
              <a href="#features" className="px-8 py-4 rounded-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-md hover:shadow-lg hover:-translate-y-1 transition-all border border-slate-200 dark:border-slate-700">
                {getTranslation(language, 'heroCTASecondary')}
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/20 dark:border-slate-800/50 h-[500px]">
              <AnimatePresence mode="wait">
                <motion.img 
                  key={currentHeroSlide}
                  src={heroSlides[currentHeroSlide]} 
                  alt="Indian Agriculture" 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute top-6 right-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl shadow-lg flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{getTranslation(language, 'weatherLabel')}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">28°C, {getTranslation(language, 'online')}</div>
                </div>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute bottom-6 left-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl shadow-lg flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-600 dark:text-green-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{getTranslation(language, 'cropHealthLabel')}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{getTranslation(language, 'excellentHealth')}</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
