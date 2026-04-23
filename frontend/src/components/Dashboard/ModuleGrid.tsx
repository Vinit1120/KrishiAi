import React from 'react';
import { Sprout, RefreshCw, CloudLightning, Bug, FlaskConical, TrendingUp, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { getTranslation } from '../../lib/translations';

interface ModuleGridProps {
  onSelectModule: (moduleId: string, moduleTitle: string) => void;
  onSelectSuggestion: (suggestion: string) => void;
  language: string;
}

export default function ModuleGrid({ onSelectModule, onSelectSuggestion, language }: ModuleGridProps) {
  const MODULES = [
    {
      id: 'recommendation',
      title: getTranslation(language, 'modCropRecTitle'),
      description: getTranslation(language, 'modCropRecDesc'),
      icon: Sprout,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      bgLight: 'bg-emerald-50',
      bgDark: 'dark:bg-emerald-900/20',
      borderColor: 'hover:border-emerald-500/50',
    },
    {
      id: 'rotation',
      title: getTranslation(language, 'modCropRotTitle'),
      description: getTranslation(language, 'modCropRotDesc'),
      icon: RefreshCw,
      iconColor: 'text-blue-600 dark:text-blue-400',
      bgLight: 'bg-blue-50',
      bgDark: 'dark:bg-blue-900/20',
      borderColor: 'hover:border-blue-500/50',
    },
    {
      id: 'weather',
      title: getTranslation(language, 'modWeatherTitle'),
      description: getTranslation(language, 'modWeatherDesc'),
      icon: CloudLightning,
      iconColor: 'text-amber-600 dark:text-amber-400',
      bgLight: 'bg-amber-50',
      bgDark: 'dark:bg-amber-900/20',
      borderColor: 'hover:border-amber-500/50',
    },
    {
      id: 'disease_fertilizer',
      title: getTranslation(language, 'modDiseaseFertilizerTitle'),
      description: getTranslation(language, 'modDiseaseFertilizerDesc'),
      icon: Bug,
      iconColor: 'text-red-600 dark:text-red-400',
      bgLight: 'bg-red-50',
      bgDark: 'dark:bg-red-900/20',
      borderColor: 'hover:border-red-500/50',
    },
    {
      id: 'mandi',
      title: getTranslation(language, 'modMandiTitle'),
      description: getTranslation(language, 'modMandiDesc'),
      icon: TrendingUp,
      iconColor: 'text-orange-600 dark:text-orange-400',
      bgLight: 'bg-orange-50',
      bgDark: 'dark:bg-orange-900/20',
      borderColor: 'hover:border-orange-500/50',
    },
  ];

  const suggestions = [
    { hi: "आज का मौसम कैसा रहेगा?", en: "How will the weather be today?", icon: CloudLightning },
    { hi: "मेरी मिट्टी के लिए सबसे अच्छी खाद कौन सी है?", en: "Which fertilizer is best for my soil?", icon: Sprout },
    { hi: "धान की फसल में लगने वाले रोगों के बारे में बताएं", en: "Tell me about diseases in paddy crops", icon: Bug },
    { hi: "मंडी में गेहूं का भाव क्या चल रहा है?", en: "What is the current price of wheat in the mandi?", icon: TrendingUp },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-start p-6 md:p-10 pb-32 overflow-y-auto bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300">

      <div className="max-w-6xl w-full mt-4 md:mt-8 relative z-10">
        <div className="text-center mb-16 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/20 blur-[100px] rounded-full pointer-events-none" />
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight relative z-10">
            {getTranslation(language, 'heroTitle')}
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium relative z-10">
            {getTranslation(language, 'heroSubtitle')}
          </p>
        </div>

        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
              {getTranslation(language, 'featuresTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MODULES.map((module, index) => (
              <motion.div
                key={module.id}
                onClick={() => onSelectModule(module.id, module.title)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className={`group cursor-pointer flex flex-col items-start p-8 bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-[2rem] border-2 border-transparent shadow-sm hover:border-emerald-500/30 hover:shadow-xl transition-all duration-300 text-left relative overflow-hidden`}
                style={{
                  background: `linear-gradient(135deg, ${module.bgLight.replace('bg-', '').replace('-50', '')}20, ${module.bgDark.replace('dark:bg-', '').replace('/20', '')}10)`,
                }}
              >
                <div className={`p-4 rounded-2xl mb-6 ${module.bgLight} ${module.bgDark} shadow-lg inline-flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform duration-300`}>
                  <module.icon className={`w-8 h-8 ${module.iconColor}`} />
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors relative z-10">
                  {module.title}
                </h3>
                <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed relative z-10 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors duration-300">
                  {module.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-8">
            {getTranslation(language, 'showSuggestions')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {suggestions.map((s, i) => (
              <motion.button
                key={i}
                onClick={() => onSelectSuggestion(language === 'English' ? s.en : s.hi)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 transition-all duration-200 group text-left"
              >
                <div className="shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-colors">
                  <s.icon className="w-4 h-4 text-slate-500 group-hover:text-emerald-600" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <span className="text-slate-700 dark:text-slate-300 text-xs font-semibold group-hover:text-emerald-700 dark:group-hover:text-emerald-300 line-clamp-2 leading-snug">
                    {language === 'English' ? s.en : s.hi}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
