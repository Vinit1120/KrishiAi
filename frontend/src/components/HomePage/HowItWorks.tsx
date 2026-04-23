import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../../lib/translations';

interface HowItWorksProps {
  language: string;
}

export default function HowItWorks({ language }: HowItWorksProps) {
  const steps = [
    {
      title: getTranslation(language, 'hiwStep1Title'),
      image: "/how-it-works-1.png",
      description: getTranslation(language, 'hiwStep1Desc')
    },
    {
      title: getTranslation(language, 'hiwStep2Title'),
      image: "/how-it-works-2.png",
      description: getTranslation(language, 'hiwStep2Desc')
    },
    {
      title: getTranslation(language, 'hiwStep3Title'),
      image: "/how-it-works-3.png",
      description: getTranslation(language, 'hiwStep3Desc')
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % steps.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <section id="how-it-works" className="py-20 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{getTranslation(language, 'howItWorksTitle')}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">
            {getTranslation(language, 'howItWorksDesc')}
          </p>
        </div>

        <div className="relative h-[500px] md:h-[600px] w-full rounded-3xl overflow-hidden shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full"
            >
              <img
                src={steps[currentIndex].image}
                alt={steps[currentIndex].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent flex flex-col justify-end p-8 md:p-12">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {currentIndex + 1}
                  </div>
                  <h3 className="text-3xl md:text-4xl font-bold text-white drop-shadow-md">{steps[currentIndex].title}</h3>
                </div>
                <p className="text-slate-200 text-lg md:text-xl max-w-2xl drop-shadow">
                  {steps[currentIndex].description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`transition-all duration-300 rounded-full h-3 ${idx === currentIndex ? 'w-10 bg-green-500' : 'w-3 bg-white/50 hover:bg-white/80'}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}