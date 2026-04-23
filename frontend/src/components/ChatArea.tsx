import { Mic, Send, Volume2, Square, Plus, Camera, Image as ImageIcon, X, Pencil, Copy, Share2, Check, Clock, Menu, ArrowRight } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { getSpeechLangCode, getTranslation, translateText } from '../lib/translations';


interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  imageUrls?: string[];
}

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (content: string, imageUrls?: string[]) => void;
  onEditMessage?: (id: string, newContent: string) => void;
  agentState: 'idle' | 'listening' | 'thinking' | 'speaking';
  setAgentState: (state: 'idle' | 'listening' | 'thinking' | 'speaking') => void;
  language: string;
  onShowError?: (msg: string) => void;
  activeChatId?: string | null;
}

function FarmerAgent({ state }: { state: 'idle' | 'listening' | 'thinking' | 'speaking' }) {
  return (
    <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-500 overflow-hidden border-2 ${state === 'listening' ? 'border-emerald-500 animate-pulse scale-110 shadow-emerald-500/20' : state === 'speaking' ? 'border-blue-500 animate-bounce shadow-blue-500/20' : 'border-slate-200 dark:border-slate-700'}`}>
      <img 
        src="/agent-icon.png" 
        alt="KhetSaathi Mitra" 
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export default function ChatArea({
  messages,
  onSendMessage,
  onEditMessage,
  agentState,
  setAgentState,
  language,
  onShowError,
  activeChatId
}: ChatAreaProps) {

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // New Image Upload States
  const [showOptions, setShowOptions] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  // Webcam States
  const [showWebcam, setShowWebcam] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [copyingId, setCopyingId] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const recommendedQuestions = [
    { emoji: '🌾', hi: 'गेहूं की पैदावार कैसे बढ़ाएं?', en: 'How to increase wheat yield?' },
    { emoji: '💰', hi: 'राजस्थान में सरसों का भाव क्या है?', en: 'Market price of Mustard in Rajasthan?' },
    { emoji: '🌱', hi: 'टमाटर के लिए सबसे अच्छी खाद?', en: 'Best fertilizer for Tomato crops?' },
    { emoji: '❄️', hi: 'फसल को पाले से कैसे बचाएं?', en: 'How to protect crops from frost?' },
    { emoji: '🌍', hi: 'काली मिट्टी के लिए कौन सी फसल सही है?', en: 'Best crop for black soil?' },
  ];

  const [translatedSuggestions, setTranslatedSuggestions] = useState(recommendedQuestions);

  useEffect(() => {
    // We already have bilingual static text, so we don't need dynamic translation for these
    setTranslatedSuggestions(recommendedQuestions);
  }, [language]);

  // Re-show suggestions on every new chat
  useEffect(() => {
    setShowSuggestions(true);
  }, [activeChatId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // MANDATORY CLEANUP: Stop speech when switching pages, screens, or unmounting
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      setAgentState('idle');
      setIsSpeaking(false);
      setSpeakingMessageId(null);
    };
  }, [setAgentState]);

  // Auto-stop speech whenever user switches to a different chat
  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpeakingMessageId(null);
    setAgentState('idle');
  }, [activeChatId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle clicking outside popup
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowOptions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.onresult = async (event: any) => {
        const transcript = event.results[0][0].transcript;
        
        try {
          const response = await fetch('/api/voice-translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: transcript, targetLanguage: language })
          });
          const data = await response.json();
          setInputValue(data.translatedText || transcript);
        } catch (e) {
          setInputValue(transcript);
        }

        setIsListening(false);
        setAgentState('idle');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setAgentState('idle');
      };
    }
  }, [setAgentState]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newImageUrls: string[] = [];
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        newImageUrls.push(URL.createObjectURL(file));
      }
    });

    setSelectedImages(prev => [...prev, ...newImageUrls]);
    setShowOptions(false);
    
    // Focus textarea after selection
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 100);
    
    // Reset input values so the same file can be selected again if needed
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const startWebcam = async () => {
    setShowOptions(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });
      streamRef.current = stream;
      setShowWebcam(true);
      
      // Wait 50ms to ensure the <video> element exists in the DOM
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(e => console.error("Play failed", e));
          };
        }
      }, 50);
    } catch (err) {
      if (onShowError) onShowError(getTranslation(language, 'authFailed'));
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowWebcam(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const imageUrl = canvas.toDataURL('image/jpeg');
      
      setSelectedImages(prev => [...prev, imageUrl]);
      stopWebcam();
      // Focus textarea after capture
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    } else {
      if (onShowError) onShowError(getTranslation(language, 'captureError'));
      stopWebcam();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const imageUrl = URL.createObjectURL(file);
          setSelectedImages(prev => [...prev, imageUrl]);
        }
      }
    }
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();

    if (selectedImages.length > 3) {
      const message = getTranslation(language, 'maxImagesError');
      if (onShowError) {
        onShowError(message);
      } else {
        alert(message);
      }
      return;
    }

    if (inputValue.trim() || selectedImages.length > 0) {
      onSendMessage(inputValue, selectedImages.length > 0 ? selectedImages : undefined);
      setInputValue('');
      setSelectedImages([]);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setAgentState('idle');
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.lang = getSpeechLangCode(language);
        recognitionRef.current.start();
        setIsListening(true);
        setAgentState('listening');
      } else {
        alert(getTranslation(language, 'speechRecognitionUnsupported'));
      }
    }
  };

  const agentStatusLabel = agentState === 'idle'
    ? getTranslation(language, 'online')
    : getTranslation(language, agentState);

  // Strip markdown for clean TTS
  const stripMarkdown = (md: string) =>
    md
      .replace(/#{1,6}\s+/g, '') // headings
      .replace(/\*\*(.+?)\*\*/g, '$1') // bold
      .replace(/\*(.+?)\*/g, '$1') // italic
      .replace(/`{1,3}[^`]*`{1,3}/g, '') // code
      .replace(/\[(.+?)\]\(.+?\)/g, '$1') // links
      .replace(/!\[.*?\]\(.*?\)/g, '') // images
      .replace(/[-_*]{3,}/g, '') // hr
      .replace(/>\s?.+/g, '') // blockquotes
      .replace(/\n{2,}/g, '. ') // double newlines → pause
      .replace(/\n/g, ' ')
      .trim();

  // Cache translations to avoid repeat network calls for same text
  const ttsCacheRef = useRef<Map<string, string>>(new Map());

  const speakText = (messageId: string, text: string) => {
    // Toggle off if already speaking
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      setAgentState('idle');
      return;
    }

    const cleanText = stripMarkdown(text);
    const isHindiText  = /[\u0900-\u097F]/.test(cleanText);
    const isEnglishSelected = language === 'English';

    const selectedLangCode = isEnglishSelected ? 'en-IN' : 'hi-IN';
    const textLangCode     = isHindiText ? 'hi-IN' : 'en-IN';
    const isSameLang       = selectedLangCode === textLangCode;

    if (isSameLang) {
      // ✅ SAME LANGUAGE → Speak immediately, zero delay
      speakNow(messageId, cleanText, selectedLangCode);
    } else {
      // 🔄 CROSS LANGUAGE → Check cache first, else translate
      const cacheKey = `${cleanText.substring(0, 100)}::${language}`;
      const cached   = ttsCacheRef.current.get(cacheKey);

      if (cached) {
        speakNow(messageId, cached, selectedLangCode);
      } else {
        setIsSpeaking(true);
        setSpeakingMessageId(messageId);
        setAgentState('speaking');

        const targetLang = isEnglishSelected ? 'English' : 'Hindi (हिन्दी)';
        translateText(cleanText, 'auto', targetLang)
          .then((translated) => {
            const finalText = translated || cleanText;
            ttsCacheRef.current.set(cacheKey, finalText);
            speakNow(messageId, finalText, selectedLangCode);
          })
          .catch(() => {
            speakNow(messageId, cleanText, textLangCode);
          });
      }
    }
  };

  const speakNow = (messageId: string, text: string, langCode: string) => {
    if (!window.speechSynthesis) {
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      setAgentState('idle');
      return;
    }
    window.speechSynthesis.cancel(); 

    setIsSpeaking(true);
    setSpeakingMessageId(messageId);
    setAgentState('speaking');

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang    = langCode;
    utterance.rate    = 1.15;  // Perfect medium speed
    utterance.pitch   = 1.05;

    // Prefer female voice
    const FEMALE_KW = ['female', 'zira', 'samantha', 'veena', 'heera', 'lekha', 'raveena', 'karen', 'ava', 'tessa'];
    const langBase   = langCode.split('-')[0];
    const voices     = window.speechSynthesis.getVoices();
    const voice =
      voices.find(v => v.lang === langCode   && FEMALE_KW.some(k => v.name.toLowerCase().includes(k))) ||
      voices.find(v => v.lang.startsWith(langBase) && FEMALE_KW.some(k => v.name.toLowerCase().includes(k))) ||
      voices.find(v => v.lang === langCode) ||
      voices.find(v => v.lang.startsWith(langBase));
    if (voice) utterance.voice = voice;

    const done = () => {
      setIsSpeaking(false);
      setSpeakingMessageId(null);
      setAgentState('idle');
    };
    utterance.onend   = done;
    utterance.onerror = done;

    window.speechSynthesis.speak(utterance);
  };


  const handleCopy = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopyingId(msgId);
    setTimeout(() => setCopyingId(null), 2000);
  };

  const handleShare = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'KhetSaathiAI Advisory',
          text: text,
          url: window.location.href
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      handleCopy(text, 'share');
      alert("Link copied to clipboard!");
    }
  };

  const handleStartEdit = (msg: Message) => {
    setEditingMessageId(msg.id);
    setEditValue(msg.content);
  };

  const handleSaveEdit = () => {
    if (editingMessageId && editValue.trim()) {
      const newContent = editValue.trim();
      onEditMessage?.(editingMessageId, newContent);
      setEditingMessageId(null);
      setEditValue('');
      // Auto re-send the updated message to get a fresh AI response
      onSendMessage(newContent);
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-3xl shadow-xl border-2 border-transparent overflow-hidden relative">
      <div className="absolute inset-0 rounded-3xl p-[2px] bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-600 animate-spin-slow opacity-50">
        <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[22px]" />
      </div>
      <div className="relative z-10 flex flex-col h-full rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-4">
             {/* Mobile Menu Toggle */}
             <button 
               onClick={() => (window as any).toggleSidebar?.()} 
               className="p-2 md:hidden text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
             >
               <Menu className="w-6 h-6" />
             </button>
             <FarmerAgent state={agentState} />
             <div>
               <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
                 {getTranslation(language, 'mitraTitle')}
               </h2>
               <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 capitalize">
                 {agentStatusLabel}
               </p>
             </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-slate-400 dark:text-slate-500">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
              <Mic className="w-8 h-8" />
            </div>
            <p className="max-w-[200px]">{getTranslation(language, 'chatPlaceholder')}</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col group ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div 
                className={`relative max-w-[85%] md:max-w-[75%] rounded-3xl p-5 shadow-md transition-all duration-300 ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none'
                }`}
              >
                {msg.imageUrls && msg.imageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {msg.imageUrls.map((url, idx) => (
                      <div key={idx} className="relative rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl bg-black/5">
                        <img
                          src={url}
                          alt={`Chat image ${idx + 1}`}
                          className="w-auto h-auto max-w-full max-h-[500px] object-contain rounded-2xl block transition-all duration-300 hover:scale-[1.01]"
                          onClick={() => window.open(url, '_blank')}
                          title="Click to view full size"
                        />
                      </div>
                    ))}
                  </div>
                )}
                
                {editingMessageId === msg.id ? (
                  <div className="flex flex-col gap-3 min-w-[200px] md:min-w-[300px]">
                    <textarea
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white outline-none focus:ring-2 focus:ring-white/50 resize-none min-h-[100px]"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                       <button onClick={() => setEditingMessageId(null)} className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors">
                        {(getTranslation(language, 'cancelBtn') || 'CANCEL').toUpperCase()}
                      </button>
                      <button onClick={handleSaveEdit} className="px-3 py-1.5 rounded-lg bg-white text-emerald-600 hover:bg-emerald-50 text-xs font-bold transition-colors flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> {(getTranslation(language, 'saveBtn') || 'SAVE').toUpperCase()}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="prose prose-sm dark:prose-invert max-w-none text-current marker:text-current leading-relaxed font-medium">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className={`mt-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {msg.role === 'user' ? (
                  <button
                    onClick={() => handleStartEdit(msg)}
                    className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all"
                    title={getTranslation(language, 'editChat')}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => speakText(msg.id, msg.content)}
                      className={`p-2 rounded-xl transition-all flex items-center gap-2 font-bold text-[10px] tracking-wider ${isSpeaking && speakingMessageId === msg.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'}`}
                    >
                      {isSpeaking && speakingMessageId === msg.id ? (
                        <>
                          <Square className="w-4 h-4 fill-current" /> {(getTranslation(language, 'stopBtn') || 'STOP').toUpperCase()}
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4" /> {(getTranslation(language, 'listenBtn') || 'LISTEN').toUpperCase()}
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all"
                      title={getTranslation(language, 'copyBtn')}
                    >
                      {copyingId === msg.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleShare(msg.content)}
                      className="p-2 text-slate-400 hover:text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-xl transition-all"
                      title={getTranslation(language, 'shareBtn')}
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Recommended Questions */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="px-4 md:px-5 pt-3 pb-1 relative"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> {getTranslation(language, 'recommendedQuestionPrefix') || 'Suggestions'}
              </span>
              <button
                onClick={() => setShowSuggestions(false)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                title="Dismiss"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {translatedSuggestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { onSendMessage(language === 'English' ? q.en : q.hi); setShowSuggestions(false); }}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-300 transition-all shadow-sm max-w-[200px]"
                >
                  <span className="text-base shrink-0">{q.emoji}</span>
                  <span className="truncate">{language === 'English' ? q.en : q.hi}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="border-t border-slate-100 dark:border-slate-800 p-4 md:p-6 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-3 relative">
        {/* Toggle Suggestions Button (only when hidden) */}
        {!showSuggestions && (
          <button 
            onClick={() => setShowSuggestions(true)}
            className="absolute -top-4 left-6 p-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-full shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-all z-20 flex items-center gap-2 px-3 scale-90 group"
          >
             <Clock className="w-3.5 h-3.5 group-hover:text-emerald-500 transition-colors" />
             <span className="text-[10px] font-bold uppercase tracking-wider">
               {getTranslation(language, 'showSuggestions') || 'Show Suggestions'}
             </span>
          </button>
        )}
        {/* Image Preview Area */}
        <AnimatePresence>
          {selectedImages.length > 0 && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 10 }}
               className="flex gap-3 overflow-x-auto pb-2 self-start w-full max-w-full custom-scrollbar"
            >
              {selectedImages.map((imgUrl, idx) => (
                <div key={idx} className="relative inline-block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
                  <img src={imgUrl} alt="Preview" className="h-20 w-auto object-cover" />
                  <button 
                    type="button"
                    onClick={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-500 text-white rounded-full backdrop-blur-sm transition-colors active:scale-95"
                    aria-label="Remove image"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="flex gap-2 items-end relative">
          
          {/* Plus Button Container */}
          <div className="relative" ref={popupRef}>
            <AnimatePresence>
              {showOptions && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.9, y: 10 }}
                   animate={{ opacity: 1, scale: 1, y: 0 }}
                   exit={{ opacity: 0, scale: 0.9, y: 10 }}
                   className="absolute bottom-full left-0 mb-3 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 overflow-hidden"
                 >
                   <button 
                     type="button"
                     onClick={startWebcam}
                     className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 transition-colors text-sm font-bold"
                     aria-label="Open Camera"
                   >
                     <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400">
                       <Camera className="w-5 h-5" />
                     </div>
                     {getTranslation(language, 'camera')}
                   </button>
                   <button 
                     type="button"
                     onClick={() => galleryInputRef.current?.click()}
                     className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 transition-colors text-sm font-bold"
                     aria-label="Upload Image"
                   >
                     <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-xl text-blue-600 dark:text-blue-400">
                       <ImageIcon className="w-5 h-5" />
                     </div>
                     {getTranslation(language, 'uploadImage')}
                   </button>
                 </motion.div>
              )}
            </AnimatePresence>
            
            <button
               type="button"
               onClick={() => setShowOptions(!showOptions)}
               className={`p-4 rounded-2xl transition-all shadow-sm ${showOptions ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'}`}
               aria-label="Add attachment"
            >
              <Plus className={`w-6 h-6 transition-transform duration-300 ${showOptions ? 'rotate-45' : ''}`} />
            </button>
          </div>

          {/* Hidden Inputs */}
          <input type="file" accept="image/*" multiple ref={galleryInputRef} style={{ display: 'none' }} onChange={handleImageSelect} />

          {/* Text Input */}
          <textarea
             ref={textareaRef}
             value={inputValue}
             onChange={(e) => setInputValue(e.target.value)}
             onPaste={handlePaste}
             placeholder={getTranslation(language, 'chatPlaceholder')}
             className="flex-1 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl resize-none max-h-32 min-h-[56px] outline-none focus:ring-2 focus:ring-emerald-500 transition-all bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
             rows={1}
             disabled={isListening}
             onKeyDown={(e) => {
               if (e.key === 'Enter' && !e.shiftKey) {
                 e.preventDefault();
                 handleSubmit(e);
               }
             }}
          />

          {/* Mic Button */}
          <button
            type="button"
            onClick={handleMicClick}
            className={`p-4 rounded-2xl transition-all shadow-sm ${isListening ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'}`}
            aria-label="Voice input"
          >
            {isListening ? <Square className="w-6 h-6 fill-current" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={(!inputValue.trim() && selectedImages.length === 0) || showWebcam}
            className="p-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl transition-all disabled:opacity-50 disabled:hover:bg-emerald-500 shadow-sm shadow-emerald-500/20 disabled:shadow-none hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center"
            aria-label="Send message"
          >
            <Send className="w-6 h-6" />
          </button>
        </form>
      </div>
    </div>
    </div>
    
    {/* Live Webcam Modal */}
    <AnimatePresence>
      {showWebcam && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black flex flex-col items-center justify-center"
          >
            <div className="relative w-full h-full bg-black flex flex-col">
              <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline
                  muted
                  className="min-w-full min-h-full object-cover scale-x-[-1]" 
                />
              </div>
              
              <div className="h-32 bg-black w-full flex items-center justify-center relative pb-8">
                <button 
                  onClick={stopWebcam}
                  className="absolute left-8 lg:left-24 p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <X className="w-8 h-8" />
                </button>
                <button 
                  onClick={capturePhoto}
                  className="w-20 h-20 rounded-full border-[4px] border-white flex items-center justify-center p-[2px] active:scale-95 transition-transform"
                >
                  <div className="w-full h-full bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  </>
  );
}