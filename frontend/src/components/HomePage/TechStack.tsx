import React from 'react';
import { MessageSquare, Bot, Globe, Code, Cpu, Network } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface TechStackProps {
  language: string;
}

export default function TechStack({ language }: TechStackProps) {
  const technologies = [
    { name: getTranslation(language, 'techNLP'), icon: <MessageSquare className="w-8 h-8" /> },
    { name: getTranslation(language, 'techML'), icon: <Bot className="w-8 h-8" /> },
    { name: getTranslation(language, 'techAPI'), icon: <Globe className="w-8 h-8" /> },
    { name: getTranslation(language, 'techPython'), icon: <Code className="w-8 h-8" /> },
    { name: getTranslation(language, 'techTF'), icon: <Cpu className="w-8 h-8" /> },
    { name: getTranslation(language, 'techMobileNet'), icon: <Network className="w-8 h-8" /> }
  ];

  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <div className="mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{getTranslation(language, 'techSectionTitle')}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg">{getTranslation(language, 'techSectionDesc')}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {technologies.map((tech, index) => (
              <div key={index} className="flex flex-col items-center gap-3 hover:opacity-100 hover:text-green-600 dark:hover:text-green-400 transition-all cursor-default group">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl shadow-sm group-hover:shadow-md group-hover:-translate-y-1 transition-all">
                  {tech.icon}
                </div>
                <span className="text-sm font-bold">{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}
