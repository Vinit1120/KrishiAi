import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Languages, Volume2, ArrowRightLeft, Loader2 } from 'lucide-react';
import { getTranslation } from '../../lib/translations';

interface TranslationToolProps {
  onClose: () => void;
  language: string;
}

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
];

export default function TranslationTool({ onClose, language }: TranslationToolProps) {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('hi');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(sourceText)}`;
      const res = await fetch(url);

      if (!res.ok) throw new Error("Translation failed. Please try again later.");
      
      const data = await res.json();
      const translated = data[0].map((item: any) => item[0]).join('');
      setTranslatedText(translated);
    } catch (err: any) {
      console.error("Translation Error:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (text: string, lang: string) => {
    if (!text) return;
    
    // Stop any current audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    window.speechSynthesis.cancel();

    const audio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`);
    audioRef.current = audio;
    audio.play().catch(err => {
      console.error("Audio play failed, falling back to Web Speech API:", err);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    });
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300 relative overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full p-6 md:p-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-1100 dark:bg-emerald-900/30 rounded-xl">
                <Languages className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{getTranslation(language, 'modChatbotTitle')}</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-all text-slate-500 dark:text-slate-400"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-8 md:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">{getTranslation(language, 'navLanguage')}</label>
                <select 
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium appearance-none"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={swapLanguages}
                className="p-3 mt-6 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-all"
              >
                <ArrowRightLeft className="w-5 h-5" />
              </button>

              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">{getTranslation(language, 'navLanguage')}</label>
                <select 
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium appearance-none"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="relative">
                  <textarea 
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder={getTranslation(language, 'chatPlaceholder')}
                    className="w-full h-64 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium resize-none"
                  />
                  <button 
                    onClick={() => handleSpeak(sourceText, sourceLang)}
                    className="absolute bottom-4 right-4 p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-all"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <div className="w-full h-64 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 text-slate-900 dark:text-white font-medium overflow-y-auto">
                    {isLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                      </div>
                    ) : translatedText ? (
                      <p className="whitespace-pre-wrap">{translatedText}</p>
                    ) : (
                      <p className="text-slate-400 italic">Translation will appear here...</p>
                    )}
                  </div>
                  {translatedText && (
                    <button 
                      onClick={() => handleSpeak(translatedText, targetLang)}
                      className="absolute bottom-4 right-4 p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-600 dark:text-slate-400 hover:text-emerald-600 transition-all"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm font-bold text-center">{error}</p>
            )}

            <button 
              onClick={handleTranslate}
              disabled={isLoading || !sourceText.trim()}
              className="w-full py-5 rounded-3xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-xl shadow-xl shadow-emerald-500/20 hover:from-emerald-400 hover:to-green-500 transition-all active:scale-[98] disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Languages className="w-6 h-6" />}
              {getTranslation(language, 'heroCTA')}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
