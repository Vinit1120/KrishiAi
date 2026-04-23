import { motion } from 'motion/react';
import {
  Leaf, Zap, ChevronRight, Tractor, Wheat, Sprout
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { getTranslation, getLanguageOptions } from '../lib/translations';

const TypewriterEffect = ({ text }: { text: string }) => {
  const [displayText, setDisplayText] = useState('');
  
  useEffect(() => {
    let currentText = '';
    let isDeleting = false;
    let timeoutId: NodeJS.Timeout;
    
    if (!text) return;
    
    const tick = () => {
      const fullText = text;
      
      if (isDeleting) {
        currentText = fullText.substring(0, currentText.length - 1);
      } else {
        currentText = fullText.substring(0, currentText.length + 1);
      }
      
      setDisplayText(currentText);
      
      let delta = 50 - Math.random() * 25;
      
      if (isDeleting) { delta /= 2; }
      
      if (!isDeleting && currentText === fullText) {
        delta = 1000;
        isDeleting = true;
      } else if (isDeleting && currentText === '') {
        isDeleting = false;
        delta = 200;
      }
      
      timeoutId = setTimeout(tick, delta);
    };
    
    timeoutId = setTimeout(tick, 100);
    
    return () => clearTimeout(timeoutId);
  }, [text]);

  return <>{displayText}</>;
};

// Sub-components
import Navbar from './HomePage/Navbar';
import Hero from './HomePage/Hero';
import Features from './HomePage/Features';
import Services from './HomePage/Services';
import HowItWorks from './HomePage/HowItWorks';
import TechStack from './HomePage/TechStack';
import Footer from './HomePage/Footer';

interface HomePageProps {
  onLoginClick: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  translationVersion?: number;
}

const LANGUAGES = getLanguageOptions();

export default function HomePage({ onLoginClick, isDarkMode, toggleDarkMode, language, setLanguage, translationVersion }: HomePageProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  const backgroundSlides = [
    "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1586771107445-d3ca888129ff?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1592982537447-6f2a6a0a3023?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-464226184884-fa280b87c399?q=80&w=2000&auto=format&fit=crop"
  ];

  const heroSlides = [
    "https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1530507629858-e4977d30e9e0?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1000&auto=format&fit=crop"
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % backgroundSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [backgroundSlides.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div className="min-h-[100dvh] bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 selection:bg-green-500/30 relative overflow-x-hidden overflow-y-auto">
      {/* Agriculture Background Animation */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Floating Tractor */}
        <motion.div
          className="absolute top-20 left-10 text-green-500/20"
          animate={{
            x: [0, 50, 0],
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Tractor className="w-16 h-16" />
        </motion.div>

        {/* Floating Wheat */}
        <motion.div
          className="absolute top-40 right-20 text-yellow-500/20"
          animate={{
            x: [0, -30, 0],
            y: [0, 15, 0],
            rotate: [0, -10, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        >
          <Wheat className="w-12 h-12" />
        </motion.div>

        {/* Floating Sprout */}
        <motion.div
          className="absolute bottom-40 left-20 text-green-400/20"
          animate={{
            x: [0, 40, 0],
            y: [0, -25, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        >
          <Sprout className="w-14 h-14" />
        </motion.div>

        {/* Floating Leaf */}
        <motion.div
          className="absolute bottom-60 right-10 text-green-600/20"
          animate={{
            x: [0, -35, 0],
            y: [0, 20, 0],
            rotate: [0, 15, 0]
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3
          }}
        >
          <Leaf className="w-10 h-10" />
        </motion.div>

        {/* Floating Zap (Technology) */}
        <motion.div
          className="absolute top-60 right-40 text-blue-500/20"
          animate={{
            x: [0, 25, 0],
            y: [0, -15, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4
          }}
        >
          <Zap className="w-8 h-8" />
        </motion.div>

        {/* Wire Animation - Circuit Lines */}
        <motion.svg
          className="absolute top-32 left-1/4 w-32 h-32 text-blue-400/10"
          viewBox="0 0 100 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <motion.path
            d="M10 50 L30 50 L30 20 L70 20 L70 80 L90 80"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0
            }}
          />
          <motion.circle
            cx="30"
            cy="50"
            r="2"
            fill="currentColor"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5
            }}
          />
          <motion.circle
            cx="70"
            cy="20"
            r="2"
            fill="currentColor"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
        </motion.svg>

        {/* Wire Animation - Zigzag Circuit */}
        <motion.svg
          className="absolute bottom-32 right-1/4 w-40 h-24 text-green-400/10"
          viewBox="0 0 100 50"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <motion.path
            d="M5 25 L20 10 L35 40 L50 15 L65 35 L80 20 L95 30"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
          <motion.circle
            cx="20"
            cy="10"
            r="1.5"
            fill="currentColor"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.5
            }}
          />
          <motion.circle
            cx="50"
            cy="15"
            r="1.5"
            fill="currentColor"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
        </motion.svg>

        {/* Wire Animation - Flowing Current */}
        <motion.div
          className="absolute top-1/2 left-10 w-20 h-1 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent rounded-full"
          animate={{
            x: [0, 100, 0],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />

        {/* Wire Animation - Pulsing Node */}
        <motion.div
          className="absolute bottom-20 left-1/3 w-3 h-3 bg-green-400/30 rounded-full"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.8, 0.3]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
        />

        {/* Wire Animation - Connecting Dots */}
        <div className="absolute top-1/4 right-10">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 h-1 bg-blue-400/20 rounded-full mb-2"
              animate={{
                opacity: [0.2, 0.8, 0.2],
                scale: [1, 1.3, 1]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2
              }}
            />
          ))}
        </div>

        {/* Neural Network Animation - Subtle Background */}
        <svg className="absolute inset-0 w-full h-full opacity-5 dark:opacity-10" viewBox="0 0 1000 1000">
          {/* Network Nodes */}
          <motion.circle cx="200" cy="150" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0 }} />
          <motion.circle cx="800" cy="200" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.5 }} />
          <motion.circle cx="500" cy="400" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }} />
          <motion.circle cx="300" cy="700" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1.5 }} />
          <motion.circle cx="750" cy="750" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 2 }} />
          <motion.circle cx="900" cy="600" r="6" fill="url(#neuralGradient1)" 
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, delay: 2.5 }} />

          {/* Connecting Lines */}
          <motion.line x1="200" y1="150" x2="500" y2="400" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
          <motion.line x1="800" y1="200" x2="500" y2="400" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }} />
          <motion.line x1="500" y1="400" x2="300" y2="700" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }} />
          <motion.line x1="300" y1="700" x2="750" y2="750" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }} />
          <motion.line x1="750" y1="750" x2="900" y2="600" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }} />
          <motion.line x1="900" y1="600" x2="800" y2="200" stroke="url(#linGradient)" strokeWidth="2" opacity="0.4"
            animate={{ strokeDasharray: ["0 100", "100 0"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2.5 }} />

          {/* Gradients */}
          <defs>
            <linearGradient id="neuralGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="linGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
            </linearGradient>
          </defs>
        </svg>

        {/* Floating Agriculture Particles - Seeds */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`seed-${i}`}
            className="absolute w-1 h-1 bg-yellow-600/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            animate={{
              y: [0, -200, 0],
              x: [0, Math.random() * 50 - 25, 0],
              opacity: [0, 0.6, 0]
            }}
            transition={{
              duration: 8 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3
            }}
          />
        ))}

        {/* Floating Agriculture Particles - Leaf Shapes */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`leaf-${i}`}
            className="absolute text-green-500/25"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            animate={{
              y: [0, -250, 0],
              x: [0, Math.random() * 60 - 30, 0],
              rotate: [0, 360, 0],
              opacity: [0, 0.5, 0]
            }}
            transition={{
              duration: 10 + i * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.25
            }}
          >
            <Leaf className="w-3 h-3" />
          </motion.div>
        ))}

        {/* Floating Agriculture Particles - Wheat bits */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`wheat-particle-${i}`}
            className="absolute w-0.5 h-0.5 bg-amber-600/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            animate={{
              y: [0, -300, 0],
              x: [0, Math.random() * 80 - 40, 0],
              opacity: [0, 0.7, 0],
              scale: [1, 1.3, 1]
            }}
            transition={{
              duration: 12 + i * 0.6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.4
            }}
          />
        ))}
      </div>

      <Navbar 
        scrolled={scrolled}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        language={language}
        setLanguage={setLanguage}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onLoginClick={onLoginClick}
        LANGUAGES={LANGUAGES}
      />

      <Hero 
        language={language}
        onLoginClick={onLoginClick}
        currentSlide={currentSlide}
        currentHeroSlide={currentHeroSlide}
        backgroundSlides={backgroundSlides}
        heroSlides={heroSlides}
      />

      <Features language={language} />

      <HowItWorks language={language} />

      <TechStack language={language} />

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-600 to-emerald-800 z-0" />
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] z-0" />
        
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <TypewriterEffect text={getTranslation(language, 'ctaTitle')} />
          </h2>
          <p className="text-green-100 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
            {getTranslation(language, 'ctaDesc')}
          </p>
          <button onClick={onLoginClick} className="px-10 py-4 rounded-full bg-white text-green-700 font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all">
            {getTranslation(language, 'ctaButton')}
          </button>
        </div>
      </section>

      <Footer language={language} isDarkMode={isDarkMode} />
    </div>
  );
}
