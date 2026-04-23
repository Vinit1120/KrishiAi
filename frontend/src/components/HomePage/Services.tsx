import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface ServicesProps {
  language: string;
}

export default function Services({ language }: ServicesProps) {
  const services = [
    {
      title: getTranslation(language, 'hiwStep1Title'),
      image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'hiwStep1Desc')
    },
    {
      title: getTranslation(language, 'hiwStep2Title'),
      image: "https://images.unsplash.com/photo-1677442d019cecf8cdc8e38f9cc37fe320409aa1153eb148b4843f4ded46accd?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'hiwStep2Desc')
    },
    {
      title: getTranslation(language, 'hiwStep3Title'),
      image: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'hiwStep3Desc')
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % services.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [services.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % services.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + services.length) % services.length);
  };

  return (
    <section id="services" className="py-20 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{getTranslation(language, 'howItWorksTitle')}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">{getTranslation(language, 'howItWorksDesc')}</p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <div className="overflow-hidden rounded-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 300 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -300 }}
                transition={{ duration: 0.5 }}
                className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800"
              >
                <div className="h-64 md:h-80 overflow-hidden">
                  <img
                    src={services[currentSlide].image}
                    alt={services[currentSlide].title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-8 text-center">
                  <h3 className="text-2xl font-bold mb-4">{services[currentSlide].title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-lg">{services[currentSlide].description}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 transition-colors z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-slate-800 transition-colors z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Dots Indicator */}
          <div className="flex justify-center mt-8 space-x-2">
            {services.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentSlide
                    ? 'bg-green-500'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
