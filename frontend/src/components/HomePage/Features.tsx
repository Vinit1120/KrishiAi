import React from 'react';
import { motion } from 'motion/react';
import { getTranslation } from '../../lib/translations';

interface FeaturesProps {
  language: string;
}

export default function Features({ language }: FeaturesProps) {
  const features = [
    {
      title: getTranslation(language, 'modCropRecTitle'),
      image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'modCropRecDesc')
    },
    {
      title: getTranslation(language, 'modCropRotTitle'),
      image: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'modCropRotDesc')
    },
    {
      title: getTranslation(language, 'modWeatherTitle'),
      image: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'modWeatherDesc')
    },
    {
      title: getTranslation(language, 'modDiseaseTitle'),
      image: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'modDiseaseDesc')
    },
    {
      title: getTranslation(language, 'modMandiTitle'),
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=800&auto=format&fit=crop",
      description: getTranslation(language, 'modMandiDesc')
    }
  ];

  return (
    <section id="features" className="py-20 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{getTranslation(language, 'featuresSectionTitle')}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg">{getTranslation(language, 'featuresSectionDesc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 group hover:shadow-xl hover:shadow-green-500/10 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-3 text-center">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
