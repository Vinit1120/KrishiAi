import React, { useState, useRef, useEffect } from 'react';
import { 
  Sprout, 
  RefreshCcw, 
  CloudSun, 
  Microscope, 
  TrendingUp, 
  Send,
  Leaf,
  Plus,
  Copy,
  X,
  Image as ImageIcon,
  Volume2,
  Share2,
  Mic,
  Languages,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import './CompactDashboard.css';
import { getSpeechLangCode, translateText, getTranslation, getLanguageOptions } from '../lib/translations';
import { synthesizeSpeech } from '../services/googleCloudService';
import { chatWithBackend } from '../services/api';

interface Message {
  role: 'bot' | 'user';
  text: string;
  image?: string;
}

const getServices = (lang: string) => [
  {
    id: 'crop-rec',
    title: getTranslation(lang, 'modCropRecTitle'),
    icon: <Sprout size={32} />,
    prompt: getTranslation(lang, 'cropRecPrompt')
  },
  {
    id: 'crop-rot',
    title: getTranslation(lang, 'modCropRotTitle'),
    icon: <RefreshCcw size={32} />,
    prompt: getTranslation(lang, 'cropRotPrompt')
  },
  {
    id: 'weather',
    title: getTranslation(lang, 'modWeatherTitle'),
    icon: <CloudSun size={32} />,
    prompt: getTranslation(lang, 'weatherPrompt')
  },
  {
    id: 'disease',
    title: getTranslation(lang, 'modDiseaseFertilizerTitle'),
    icon: <Microscope size={32} />,
    prompt: getTranslation(lang, 'diseasePrompt')
  },
  {
    id: 'mandi',
    title: getTranslation(lang, 'modMandiTitle'),
    icon: <TrendingUp size={32} />,
    prompt: getTranslation(lang, 'mandiPrompt')
  }
];

function Toast({ message, type, onClose, language }: { message: string, type: 'success' | 'error', onClose: () => void, language: string }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className={`fixed bottom-8 right-8 z-[200] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl transition-all border border-white/20 ${
        type === 'success' 
          ? 'bg-emerald-600 text-white' 
          : 'bg-red-600 text-white'
      }`}
    >
      <div className="p-2 rounded-xl bg-white/20">
        {type === 'success' ? (
          <CheckCircle2 className="w-6 h-6 text-white" />
        ) : (
          <AlertCircle className="w-6 h-6 text-white" />
        )}
      </div>
      <div className="flex flex-col">
        <p className="text-xs font-black uppercase opacity-70 mb-0.5">
          {getTranslation(language, type === 'success' ? 'toastSuccess' : 'toastAttention')}
        </p>
        <p className="text-base font-bold">{message}</p>
      </div>
      <button 
        onClick={onClose}
        className="ml-4 p-1 hover:bg-white/10 rounded-full transition-colors"
      >
        <X className="w-4 h-4 text-white/60" />
      </button>
    </motion.div>
  );
}

export default function CompactDashboard() {
  const [language, setLanguage] = useState(() => localStorage.getItem('khet_language') || 'English');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Initialize with translated welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { role: 'bot', text: getTranslation(language, 'welcomeMsg') }
      ]);
    }
    
    // Check for login success
    if (localStorage.getItem('loginSuccessMessage')) {
      setToast({ message: getTranslation(language, 'loginSuccess'), type: 'success' });
      localStorage.removeItem('loginSuccessMessage');
    }
  }, []);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [copiedLabel, setCopiedLabel] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const services = getServices(language);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    localStorage.setItem('khet_language', language);
  }, [language]);

  // MANDATORY CLEANUP: Stop all audio when switching away
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + ' ' + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleCardClick = (service: any) => {
    setMessages(prev => [...prev, 
      { role: 'user', text: service.title },
      { role: 'bot', text: service.prompt }
    ]);
  };

  const handleSend = async (content: string = input, image: string | null = selectedImage) => {
    if (!content.trim() && !image) return;

    const userMsg: Message = { 
      role: 'user', 
      text: content,
      image: image || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImage(null);
    
    // Real AI response from backend
    try {
      const msgHistory = messages.map(m => ({
        role: m.role,
        content: m.text
      })).slice(-10);

      const response = await chatWithBackend(content, msgHistory, undefined, language);
      const botMsg: Message = { 
        role: 'bot', 
        text: response.response 
      };
      
      setMessages(prev => [...prev, botMsg]);
      handleSpeak(botMsg.text, (Date.now() + Math.random()).toString());
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorMsg: Message = { 
        role: 'bot', 
        text: getTranslation(language, 'aiConnectionError') 
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  const handleSpeak = async (text: string, id: string) => {
    // Stop previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      setIsSpeaking(null);
    }

    if (isSpeaking === id) return;

    setIsSpeaking(id);
    const langCode = getSpeechLangCode(language);

    try {
      // Use Web Speech API directly (strongly typed)
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.95;
      utterance.pitch = 1.1;
      utterance.onend = () => setIsSpeaking(null);
      utterance.onerror = () => setIsSpeaking(null);
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech synthesis failed:', err);
      setIsSpeaking(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(true);
    setTimeout(() => setCopiedLabel(false), 2000);
  };

  const handleShare = (text: string) => {
    const shareText = `KhetSaathiAI Advice:\n${text}`;
    if (navigator.share) {
      navigator.share({ title: 'KhetSaathiAI Advice', text: shareText });
    } else {
      const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
      window.open(url, '_blank');
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.lang = getSpeechLangCode(language);
        recognitionRef.current.start();
        setIsListening(true);
      } else {
        alert('Speech recognition not supported');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setSelectedImage(url);
      // Focus input after selection
      setTimeout(() => {
        const input = document.querySelector('.chat-input') as HTMLInputElement;
        if (input) input.focus();
      }, 100);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const url = URL.createObjectURL(file);
          setSelectedImage(url);
        }
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setSelectedImage(url);
    }
  };

  const copyImageToClipboard = async () => {
    if (!selectedImage) return;
    try {
      const response = await fetch(selectedImage);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      setCopiedLabel(true);
      setTimeout(() => setCopiedLabel(false), 2000);
    } catch (err) {
      console.error('Failed to copy image: ', err);
    }
  };

  return (
    <div className="compact-dashboard" onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}>
      <header className="compact-header">
        <div className="logo-container">
          <Leaf className="logo-icon" color="#22C55E" />
          <h1>{getTranslation(language, 'siteName')}</h1>
        </div>
        <p className="subtitle">{getTranslation(language, 'heroSubtitle')}</p>
      </header>

      <main className="compact-main">
        <div className="services-grid">
          {services.map((service) => (
            <div 
              key={service.id} 
              className="service-card cursor-default"
            >
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
            </div>
          ))}
        </div>

        <div className="messages-area">
          {messages.map((msg, idx) => {
            const msgId = `msg-${idx}`;
            return (
              <div key={idx} className={`message-group ${msg.role === 'user' ? 'user' : 'bot'}`}>
                <div className={`message ${msg.role}`}>
                  {msg.image && (
                    <div style={{ marginBottom: '0.5rem' }}>
                      <img src={msg.image} alt="User upload" style={{ maxWidth: '200px', borderRadius: '8px' }} />
                    </div>
                  )}
                  {msg.text}
                </div>
                
                {msg.role === 'bot' && (
                  <div className="message-actions">
                    <button onClick={() => handleCopy(msg.text)} className="action-btn-small" title={getTranslation(language, 'copy')}>
                      <Copy size={12} /> <span>{getTranslation(language, 'copy')}</span>
                    </button>
                    <button onClick={() => handleShare(msg.text)} className="action-btn-small" title={getTranslation(language, 'share')}>
                      <Share2 size={12} /> <span>{getTranslation(language, 'share')}</span>
                    </button>
                    <button onClick={() => handleSpeak(msg.text, msgId)} className={`action-btn-small ${isSpeaking === msgId ? 'active' : ''}`} title={getTranslation(language, 'speak')}>
                      {isSpeaking === msgId ? <Loader2 size={12} className="animate-spin" /> : <Volume2 size={12} />}
                      <span>{isSpeaking === msgId ? "..." : getTranslation(language, 'speak')}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-container" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
          {selectedImage && (
            <div className="image-preview-area">
              <div className="thumbnail-container">
                <img src={selectedImage} alt="Preview" className="thumbnail-img" />
                <div className="thumbnail-actions">
                  <button type="button" className="action-btn copy" onClick={copyImageToClipboard} title="Copy Image">
                    <Copy size={14} />
                  </button>
                  <button type="button" className="action-btn remove" onClick={() => setSelectedImage(null)} title="Remove Image">
                    <X size={14} />
                  </button>
                </div>
                {copiedLabel && (
                  <div style={{ position: 'absolute', top: '-30px', left: '0', background: '#22C55E', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '10px' }}>
                    Image copied
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div className="input-row">
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*" 
              onChange={handleFileSelect} 
            />
            <button 
              type="button" 
              className="plus-button" 
              onClick={() => fileInputRef.current?.click()}
            >
              <Plus size={24} />
            </button>
            <input 
              type="text" 
              className="chat-input" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={handlePaste}
              placeholder={getTranslation(language, 'chatInputPlaceholder')}
            />
            <button type="button" className={`mic-button ${isListening ? 'listening' : ''}`} onClick={toggleMic}>
              <Mic size={20} />
            </button>
            <button type="submit" className="send-button">
              <Send size={20} />
            </button>
          </div>
        </form>
      </main>

      {/* Language Selector Bottom Left */}
      <div className="language-selector-fixed">
        <div className="relative group">
          <button className="lang-btn">
            <Languages size={18} />
            <span>{language.split(' ')[0]}</span>
          </button>
          <div className="lang-dropdown">
            {getLanguageOptions().map((lang) => (
              <button 
                key={lang} 
                className={`lang-option ${language === lang ? 'active' : ''}`}
                onClick={() => setLanguage(lang)}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
            language={language}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
