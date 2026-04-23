import { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import Profile from './Profile';
import FeatureUI from './Dashboard/FeatureUI';
import TranslationTool from './Dashboard/TranslationTool';
import ModuleGrid from './Dashboard/ModuleGrid';
import { Menu, Send, Mic, Image as ImageIcon, Loader2, Square, Zap, CheckCircle2, AlertCircle, X, Plus, Camera, Sprout, RefreshCw, CloudLightning, Bug, FlaskConical, TrendingUp, Globe, Languages, Volume2, ArrowRightLeft, Upload, ChevronRight, Droplets, Thermometer, Wind, Search, MapPin, ChevronDown, Edit, MessageSquare, Sun, Moon, LogOut } from 'lucide-react';
import { User, signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, setDoc, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { getTranslation, getSpeechLangCode, getLanguageOptions, translateText } from '../lib/translations';
import { getProfilePhoto, isValidProfilePhoto } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { chatWithBackend } from '../services/api';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  imageUrls?: string[];
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
}

interface DashboardProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  user: User;
  language: string;
  setLanguage: (lang: string) => void;
  translationVersion?: number;
}

// Note: Gemini AI will be initialized lazily in handleSendMessage to avoid crashes if API key is missing.

function Toast({ message, type, onClose, language }: { message: string, type: 'success' | 'error', onClose: () => void, language: string }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 100, x: 0 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, y: 100, x: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className={`fixed bottom-8 right-8 z-[200] flex items-center gap-4 px-6 py-4 rounded-2xl shadow-2xl transition-all border border-white/20 ${
        type === 'success' 
          ? 'bg-emerald-600 text-white shadow-emerald-500/40' 
          : 'bg-red-600 text-white shadow-red-500/40'
      }`}
    >
      <div className={`p-2 rounded-xl bg-white/20`}>
        {type === 'success' ? (
          <CheckCircle2 className="w-6 h-6 shrink-0 text-white" />
        ) : (
          <AlertCircle className="w-6 h-6 shrink-0 text-white" />
        )}
      </div>
      <div className="flex flex-col">
        <p className="text-sm font-black tracking-tight uppercase opacity-70 mb-0.5">
          {getTranslation(language, type === 'success' ? 'toastSuccess' : 'toastAttention')}
        </p>
        <p className="text-base font-bold leading-tight">{message}</p>
      </div>
      <button 
        onClick={onClose}
        className="ml-4 p-2 hover:bg-white/10 rounded-full transition-colors self-start"
      >
        <X className="w-5 h-5 text-white/60" />
      </button>
    </motion.div>
  );
}

export default function Dashboard({ isDarkMode, toggleDarkMode, user, language, setLanguage, translationVersion }: DashboardProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [agentState, setAgentState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [showProfile, setShowProfile] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [selectedModule, setSelectedModule] = useState<{id: string, title: string} | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const dashboardFileInputRef = useRef<HTMLInputElement>(null);
  const dashboardCameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedDashboardImages, setSelectedDashboardImages] = useState<string[]>([]);
  const [showDashboardOptions, setShowDashboardOptions] = useState(false);
  const dashboardPopupRef = useRef<HTMLDivElement>(null);

  // Dashboard Webcam States
  const [showDashboardWebcam, setShowDashboardWebcam] = useState(false);
  const dashboardVideoRef = useRef<HTMLVideoElement>(null);
  const dashboardStreamRef = useRef<MediaStream | null>(null);

  const recognitionRef = useRef<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [profileImgError, setProfileImgError] = useState(false);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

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

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        setAgentState('idle');
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        setAgentState('idle');
      };
    }
  }, []);

  // Check for successful login toast
  useEffect(() => {
    if (localStorage.getItem('loginSuccessMessage')) {
      setToast({ message: getTranslation(language, 'loginSuccess'), type: 'success' });
      localStorage.removeItem('loginSuccessMessage');
    }
  }, [language]);

  // Expose sidebar toggle to window for mobile header access
  useEffect(() => {
    (window as any).toggleSidebar = () => setIsSidebarOpen(prev => !prev);
    return () => {
      delete (window as any).toggleSidebar;
    };
  }, []);

  // Auto-dismiss toast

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
  // Handle click outside for dashboard options
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dashboardPopupRef.current && !dashboardPopupRef.current.contains(event.target as Node)) {
        setShowDashboardOptions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  // Load chats from Firestore
  useEffect(() => {
    if (!user) return;

    const chatsRef = collection(db, 'users', user.uid, 'chats');
    const q = query(chatsRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedChats: Chat[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Chat));
      setChats(loadedChats);
      setIsLoadingChats(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleNewChat = () => {
    setActiveChatId(null);
    setInputValue('');
    setSelectedDashboardImages([]);
    setResetKey(prev => prev + 1);
    setShowProfile(false);
    setSelectedModule(null);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteChat = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'chats', id));
      if (activeChatId === id) {
        setActiveChatId(null);
      }
      setToast({ message: getTranslation(language, 'deleteChatSuccess'), type: 'success' });
    } catch (error) {
      console.error("Error deleting chat:", error);
      setToast({ message: getTranslation(language, 'deleteChatFailed'), type: 'error' });
    }
  };

  const handleRenameChat = async (id: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    try {
      const chatRef = doc(db, 'users', user.uid, 'chats', id);
      await setDoc(chatRef, { title: newTitle.trim(), updatedAt: serverTimestamp() }, { merge: true });
      // onSnapshot automatically updates the UI
    } catch (error) {
      console.error("Error renaming chat", error);
      setToast({ message: getTranslation(language, 'renameChatFailed'), type: 'error' });
    }
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setShowProfile(false);
    setSelectedModule(null);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectModule = (moduleId: string, moduleTitle: string) => {
    setSelectedModule({ id: moduleId, title: moduleTitle });
    setActiveChatId(null);
    setShowProfile(false);
  };

  const handleProfileClick = () => {
    setShowProfile(true);
    setActiveChatId(null);
    setSelectedModule(null);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSuggestion = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleSendMessage = async (content: string, imageUrls?: string[]) => {
    // 1. Sanitize API Key (strip quotes if present)
    const rawKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const apiKey = rawKey.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').trim();
    
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      setToast({ message: getTranslation(language, 'apiKeyMissing'), type: 'error' });
      return;
    }

    let currentChatId = activeChatId;
    const chatsRef = collection(db, 'users', user.uid, 'chats');

    try {
      const userMsg: Message = { 
        id: Date.now().toString(), 
        role: 'user', 
        content: content
      };
      if (imageUrls && imageUrls.length > 0) userMsg.imageUrls = imageUrls;

      // 2. Handle Chat Creation/Update
      if (!currentChatId) {
        const newChatDoc = await addDoc(chatsRef, {
          title: content.substring(0, 30) + (content.length > 30 ? '...' : ''),
          messages: [userMsg],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        currentChatId = newChatDoc.id;
        setActiveChatId(currentChatId); // Transition UI immediately
      } else {
        const chatRef = doc(db, 'users', user.uid, 'chats', currentChatId);
        const chatSnap = await getDoc(chatRef);
        if (chatSnap.exists()) {
          const currentMessages = chatSnap.data().messages || [];
          await setDoc(chatRef, {
            messages: [...currentMessages, userMsg],
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
      }

      // 3. AI Generation Logic
      const chatRef = doc(db, 'users', user.uid, 'chats', currentChatId);
      setAgentState('thinking');
      
      let responseText = "";
      
      try {
        // Prepare conversation history for the backend
        const currentChat = activeChatId ? chats.find(c => c.id === activeChatId) : null;
        let msgHistory = currentChat?.messages.map(m => ({
          role: m.role === 'agent' ? 'bot' : 'user',
          content: m.content
        })) || [];

        // If the current message isn't in history yet (due to state lag), add it at the end
        if (msgHistory.length === 0 || msgHistory[msgHistory.length - 1].content !== content) {
          // Note: The logic in process_query uses history to understand context, 
          // so we send the history UP TO the current message.
        }
        
        // Trim to last 10 for performance
        msgHistory = msgHistory.slice(-10);

        // Try Backend First (Specialized Agri Router)
        const response = await chatWithBackend(content, msgHistory, undefined, language);
        responseText = response.response;
      } catch (backendError) {
        console.warn("Backend unavailable, falling back to Gemini:", backendError);
        
        const currentChat = activeChatId ? chats.find(c => c.id === activeChatId) : null;
        const history = currentChat?.messages.map((m: any) => `${m.role === 'user' ? 'Farmer' : 'Agent'}: ${m.content}`).join('\n') || '';

        const langMap: Record<string, string> = {
          'English': 'ENGLISH', 
          'Hindi': 'HINDI'
        };
        const currentLangFull = langMap[language] || 'ENGLISH';

        const systemPrompt = `You are KhetSaathiAi, a professional agricultural expert. 
REPLY STRICTLY in ${currentLangFull}. Avoid any other language.
BE CONCISE and provide DIRECT answers to help the farmer immediately.

Context:
Farmer's query: ${content}
History: ${history}`;

        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
          const geminiResponse = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: systemPrompt }] }]
            })
          });
          
          if (!geminiResponse.ok) throw new Error("Gemini API error");
          
          const geminiData = await geminiResponse.json();
          responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't process that request.";
        } catch (geminiError) {
          console.error("Local Gemini Fallback failed:", geminiError);
          throw geminiError;
        }
      }

      setAgentState('speaking');
      const agentMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'agent', 
        content: responseText || "I'm sorry, I couldn't process that request."
      };

      // Update chat with agent response
      const updatedChatSnap = await getDoc(chatRef);
      if (updatedChatSnap.exists()) {
        const updatedMessages = updatedChatSnap.data().messages || [];
        await setDoc(chatRef, {
          messages: [...updatedMessages, agentMsg],
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      setTimeout(() => {
        setAgentState('idle');
      }, 2500);

    } catch (error: any) {
      console.error("AI Error:", error);
      setAgentState('idle');
      
      const errorMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'agent', 
        content: getTranslation(language, 'aiConnectionError')
      };
      
      if (currentChatId) {
        const chatRef = doc(db, 'users', user.uid, 'chats', currentChatId);
        const updatedChatSnap = await getDoc(chatRef);
        if (updatedChatSnap.exists()) {
          const updatedMessages = updatedChatSnap.data().messages || [];
          await setDoc(chatRef, {
            messages: [...updatedMessages, errorMsg],
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
      }
    }
  };

  const handleEditMessage = async (messageId: string, newContent: string) => {
    if (!activeChatId || !user) return;

    try {
      const chatRef = doc(db, 'users', user.uid, 'chats', activeChatId);
      const chatSnap = await getDoc(chatRef);
      
      if (chatSnap.exists()) {
        const messages = chatSnap.data().messages || [];
        const messageIndex = messages.findIndex((m: Message) => m.id === messageId);
        
        if (messageIndex !== -1) {
          const updatedMessages = [...messages];
          updatedMessages[messageIndex] = { 
            ...updatedMessages[messageIndex], 
            content: newContent 
          };
          
          await setDoc(chatRef, { 
            messages: updatedMessages,
            updatedAt: serverTimestamp() 
          }, { merge: true });

          // If it was the last message and it's from user, trigger regeneration
          if (messageIndex === messages.length - 1 && messages[messageIndex].role === 'user') {
            // We could trigger regeneration here, but for now we'll just update the content.
            // Regenerating automatically after every edit might be confusing unless requested.
          }
        }
      }
    } catch (error) {
      console.error("Error editing message:", error);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId);

  const handleQuickChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedDashboardImages.length > 3) {
      setToast({ message: getTranslation(language, 'maxImagesError'), type: 'error' });
      return;
    }

    if (inputValue.trim() || selectedDashboardImages.length > 0) {
      handleSendMessage(inputValue, selectedDashboardImages.length > 0 ? selectedDashboardImages : undefined);
      setInputValue('');
      setSelectedDashboardImages([]);
    }
  };

  const handleDashboardImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newImageUrls: string[] = [];
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        newImageUrls.push(URL.createObjectURL(file));
      }
    });

    setSelectedDashboardImages(prev => [...prev, ...newImageUrls]);
    setShowDashboardOptions(false);
    
    if (dashboardFileInputRef.current) dashboardFileInputRef.current.value = '';
  };

  const startDashboardWebcam = async () => {
    setShowDashboardOptions(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });
      dashboardStreamRef.current = stream;
      setShowDashboardWebcam(true);
      
      // Wait 50ms for React to mount the video element before attaching the stream
      setTimeout(() => {
        if (dashboardVideoRef.current) {
          dashboardVideoRef.current.srcObject = stream;
          dashboardVideoRef.current.onloadedmetadata = () => {
            dashboardVideoRef.current?.play().catch(e => console.error("Dashboard Play failed", e));
          };
        }
      }, 50);
    } catch (err) {
      setToast({ message: getTranslation(language, 'cameraError'), type: 'error' });
    }
  };

  const stopDashboardWebcam = () => {
    if (dashboardStreamRef.current) {
      dashboardStreamRef.current.getTracks().forEach(track => track.stop());
      dashboardStreamRef.current = null;
    }
    setShowDashboardWebcam(false);
  };

  const captureDashboardPhoto = () => {
    if (dashboardVideoRef.current && dashboardVideoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = dashboardVideoRef.current.videoWidth;
      canvas.height = dashboardVideoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(dashboardVideoRef.current, 0, 0);
      const imageUrl = canvas.toDataURL('image/jpeg');
      
      setSelectedDashboardImages(prev => [...prev, imageUrl]);
      stopDashboardWebcam();
    } else {
      setToast({ message: getTranslation(language, 'captureError'), type: 'error' });
      stopDashboardWebcam();
    }
  };

  return (
    <div className="flex h-[100dvh] w-full bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
      <div className="absolute inset-0 agri-pattern opacity-[0.03] dark:opacity-[0.02] pointer-events-none" />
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

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:transform-none transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-80 md:w-80' : 'w-80 md:w-0 overflow-hidden'} shadow-2xl md:shadow-none flex-shrink-0 bg-white dark:bg-[#0B1120] z-50`}>
        <div className="w-80 h-full">
          <Sidebar
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
            language={language}
            setLanguage={setLanguage}
            onNewChat={handleNewChat}
            recentChats={chats.map(c => ({ id: c.id, title: c.title }))}
            onDeleteChat={handleDeleteChat}
            onRenameChat={handleRenameChat}
            onSelectChat={handleSelectChat}
            activeChatId={activeChatId}
            user={user}
            onProfileClick={handleProfileClick}
            onCloseSidebar={() => setIsSidebarOpen(false)}
          />
        </div>
      </div>

      {/* Desktop Collapsed Vertical Sidebar Strip (Only visible when main sidebar is closed) */}
      <div className={`hidden md:flex flex-col bg-[#f9f9f9] dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/60 transition-all duration-300 ease-in-out overflow-hidden z-40 relative ${isSidebarOpen ? 'w-0 opacity-0' : 'w-16 opacity-100'}`}>
        <div className="flex-1 flex flex-col items-center py-4 gap-5 w-16 min-w-[4rem]">
          {/* Logo / Hover Menu */}
          <div 
            className="relative group cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors" 
            onClick={() => setIsSidebarOpen(true)}
            title={getTranslation(language, 'siteName')}
          >
            <img src="/logo.png" className="w-7 h-7 rounded-md absolute transition-opacity duration-200 group-hover:opacity-0" alt={getTranslation(language, 'siteName')} />
            <Menu className="w-5 h-5 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100 text-slate-600 dark:text-slate-300" />
          </div>
 
           {/* New Chat */}
           <button onClick={handleNewChat} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors p-0" title={getTranslation(language, 'newChat')}>
             <Edit className="w-5 h-5" />
           </button>
 
           {/* Recent Chats */}
           <button onClick={() => setIsSidebarOpen(true)} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors p-0" title={getTranslation(language, 'recentChats')}>
             <MessageSquare className="w-5 h-5" />
           </button>
        </div>
        
        {/* Bottom Section: Theme -> Language -> Profile -> Logout */}
        <div className="flex flex-col items-center py-4 gap-4 w-16 min-w-[4rem] mt-auto">
          {/* Theme */}
          <button onClick={toggleDarkMode} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors p-0" title={isDarkMode ? getTranslation(language, 'lightMode') : getTranslation(language, 'darkMode')}>
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Language (Native Dropdown Overlay) */}
          <div className="relative group" title={getTranslation(language, 'navLanguage')}>
            <button className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors p-0">
              <Globe className="w-5 h-5" />
            </button>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800"
            >
              {getLanguageOptions().map((lang) => (
                <option key={lang} value={lang} className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 font-medium">
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Profile */}
          <div className="cursor-pointer" onClick={handleProfileClick} title={user?.displayName || getTranslation(language, 'profile')}>
            <div className="relative w-8 h-8 rounded-full bg-slate-900 dark:bg-emerald-600/30 flex items-center justify-center text-white dark:text-emerald-400 font-bold text-sm border-2 border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              <span className="z-0">{(user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0) || 'U').toUpperCase()}</span>
              {!profileImgError && getProfilePhoto(user) && (
                <img 
                  src={getProfilePhoto(user)!} 
                  alt="Profile" 
                  className="absolute inset-0 w-full h-full object-cover z-10" 
                  referrerPolicy="no-referrer" 
                  crossOrigin="anonymous"
                  onError={() => setProfileImgError(true)} 
                />
              )}
            </div>
          </div>

          {/* Logout */}
          <button onClick={() => signOut(auth)} className="w-10 h-10 mt-1 flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors p-0" title={getTranslation(language, 'logout')}>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 relative z-10 w-full transition-all duration-300">
        {/* Transparent Glass Top Bar (Title Only on Desktop) */}
        <div className={`sticky top-0 z-30 flex items-center p-2 bg-white/60 dark:bg-[#0B1120]/60 backdrop-blur-md border-b border-white/20 dark:border-slate-800/40 transition-all ${isSidebarOpen ? 'hidden md:hidden' : 'flex'}`}>
           <div className="md:hidden flex items-center">
             <div 
               className="relative group cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
               onClick={() => setIsSidebarOpen(true)}
             >
               <img src="/logo.png" className="w-6 h-6 rounded-md absolute transition-opacity duration-200 group-hover:opacity-0" alt="Logo" />
               <Menu className="w-5 h-5 absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100 text-slate-600 dark:text-slate-300" />
             </div>
             <button onClick={handleNewChat} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors ml-1">
               <Edit className="w-5 h-5" />
             </button>
           </div>
           
           <span className="font-extrabold text-xl tracking-tight text-slate-800 dark:text-white ml-2 pointer-events-none hidden md:block">{getTranslation(language, 'siteName')}</span>
           <span className="font-extrabold text-xl tracking-tight text-slate-800 dark:text-white ml-2 pointer-events-none md:hidden">{getTranslation(language, 'siteName')}</span>
        </div>

        <div className="flex-1 flex flex-col min-h-0 relative">
          <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {showProfile ? (
                <motion.div 
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <Profile 
                    user={user} 
                    onClose={() => setShowProfile(false)} 
                    setToast={(message, type) => setToast({ message, type })}
                    language={language}
                  />
                </motion.div>
              ) : selectedModule?.id === 'translator' ? (
                <motion.div 
                  key="translator"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <TranslationTool 
                    onClose={() => setSelectedModule(null)} 
                    language={language} 
                  />
                </motion.div>
              ) : selectedModule ? (
                <motion.div 
                  key="feature"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <FeatureUI 
                    moduleId={selectedModule.id}
                    moduleName={selectedModule.title} 
                    onClose={() => setSelectedModule(null)} 
                    language={language} 
                  />
                </motion.div>
              ) : activeChatId ? (
                <motion.div 
                  key="chat"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <ChatArea
                    messages={activeChat?.messages || []}
                    onSendMessage={handleSendMessage}
                    onEditMessage={handleEditMessage}
                    agentState={agentState}
                    setAgentState={setAgentState}
                    language={language}
                    activeChatId={activeChatId}
                    onShowError={(msg) => setToast({ message: msg, type: 'error' })}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key={`grid-${resetKey}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex-1 flex flex-col min-h-0"
                >
                  <ModuleGrid
                    onSelectModule={handleSelectModule}
                    onSelectSuggestion={handleSuggestion}
                    language={language}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Persistent Chat Input at the bottom of everything */}
          {!activeChatId && !showProfile && (
            <div className="p-4 md:p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-slate-200/50 dark:border-slate-800/50 z-10 flex flex-col gap-3">
              
              <AnimatePresence>
                {selectedDashboardImages.length > 0 && (
                  <motion.div 
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, y: 10 }}
                     className="flex gap-3 overflow-x-auto pb-2 self-start w-full max-w-4xl mx-auto custom-scrollbar"
                  >
                    {selectedDashboardImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative inline-block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
                        <img src={imgUrl} alt="Preview" className="h-16 w-auto object-cover" />
                        <button 
                          type="button"
                          onClick={() => setSelectedDashboardImages(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-500 text-white rounded-full backdrop-blur-sm transition-colors active:scale-95"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="max-w-4xl mx-auto w-full flex items-end gap-3 md:gap-4 relative">
                
                <div className="relative" ref={dashboardPopupRef}>
                  <AnimatePresence>
                    {showDashboardOptions && (
                       <motion.div 
                         initial={{ opacity: 0, scale: 0.9, y: 10 }}
                         animate={{ opacity: 1, scale: 1, y: 0 }}
                         exit={{ opacity: 0, scale: 0.9, y: 10 }}
                         className="absolute bottom-full left-0 mb-3 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 overflow-hidden"
                       >
                         <button 
                           type="button"
                           onClick={startDashboardWebcam}
                           className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 transition-colors text-sm font-bold"
                         >
                           <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400">
                             <Camera className="w-5 h-5" />
                           </div>
                           {getTranslation(language, 'camera')}
                         </button>
                         <button 
                           type="button"
                           onClick={() => dashboardFileInputRef.current?.click()}
                           className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 transition-colors text-sm font-bold"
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
                     onClick={() => setShowDashboardOptions(!showDashboardOptions)}
                     className={`p-4 rounded-full transition-all shadow-sm flex items-center justify-center ${showDashboardOptions ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-transparent text-slate-500 dark:text-slate-400'}`}
                  >
                    <Plus className={`w-6 h-6 transition-transform duration-300 ${showDashboardOptions ? 'rotate-45' : ''}`} />
                  </button>
                </div>

                <form 
                  onSubmit={handleQuickChatSubmit}
                  className="flex-1 relative flex items-end bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-[2rem] overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500 focus-within:bg-white dark:focus-within:bg-slate-800 transition-all shadow-sm"
                >
                  <input type="file" ref={dashboardFileInputRef} accept="image/*" multiple onChange={handleDashboardImageSelect} style={{ display: 'none' }} />

                  <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onPaste={(e) => {
                      const items = e.clipboardData.items;
                      for (let i = 0; i < items.length; i++) {
                        if (items[i].type.indexOf('image') !== -1) {
                          const file = items[i].getAsFile();
                          if (file) {
                            const imageUrl = URL.createObjectURL(file);
                            setSelectedDashboardImages(prev => [...prev, imageUrl]);
                          }
                        }
                      }
                    }}
                    placeholder={getTranslation(language, 'chatPlaceholder')}
                    className="flex-1 max-h-32 min-h-[60px] py-4 px-4 bg-transparent border-none focus:ring-0 resize-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-base font-medium outline-none"
                    rows={1}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleQuickChatSubmit(e);
                      }
                    }}
                  />
                </form>

                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleMicClick}
                    className={`p-4 rounded-full flex items-center justify-center transition-all shadow-lg ${
                      isListening 
                        ? 'bg-red-500 text-white animate-pulse shadow-red-500/30' 
                        : 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800'
                    }`}
                    title={getTranslation(language, 'voiceAssistantTitle')}
                  >
                    {isListening ? <Square className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleQuickChatSubmit}
                    disabled={(!inputValue.trim() && selectedDashboardImages.length === 0) || showDashboardWebcam}
                    className="p-4 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-6 h-6 ml-1" />
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Dashboard Webcam Modal */}
      <AnimatePresence>
        {showDashboardWebcam && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black flex flex-col items-center justify-center"
          >
            <div className="relative w-full h-full bg-black flex flex-col">
              <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
                <video 
                  ref={dashboardVideoRef} 
                  autoPlay 
                  playsInline
                  muted
                  className="min-w-full min-h-full object-cover scale-x-[-1]" 
                />
              </div>
              
              <div className="h-32 bg-black w-full flex items-center justify-center relative pb-8">
                <button 
                  onClick={stopDashboardWebcam}
                  className="absolute left-8 lg:left-24 p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <X className="w-8 h-8" />
                </button>
                <button 
                  onClick={captureDashboardPhoto}
                  className="w-20 h-20 rounded-full border-[4px] border-white flex items-center justify-center p-[2px] active:scale-95 transition-transform"
                >
                  <div className="w-full h-full bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
