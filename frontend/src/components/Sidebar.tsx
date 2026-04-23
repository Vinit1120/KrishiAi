import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, MessageSquarePlus, MessageSquare, Trash2, Moon, Sun, Globe, LogOut, Edit, Menu, ChevronLeft, Plus, Search, Pencil } from 'lucide-react';
import { auth } from '../firebase';
import { signOut, User } from 'firebase/auth';
import { getTranslation, getLanguageOptions, preloadLanguage } from '../lib/translations';
import { getProfilePhoto } from '../lib/utils';

interface SidebarProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  onNewChat: () => void;
  recentChats: { id: string; title: string }[];
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onSelectChat: (id: string) => void;
  activeChatId: string | null;
  user: User;
  onProfileClick: () => void;
  onCloseSidebar?: () => void;
}

const LANGUAGES = getLanguageOptions();

export default function Sidebar({
  isDarkMode,
  toggleDarkMode,
  language,
  setLanguage,
  onNewChat,
  recentChats,
  onDeleteChat,
  onRenameChat,
  onSelectChat,
  activeChatId,
  user,
  onProfileClick,
  onCloseSidebar
}: SidebarProps) {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editChatTitle, setEditChatTitle] = useState('');
  const [imgError, setImgError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  // Ensure all translations are loaded when language changes
  useEffect(() => {
    preloadLanguage(language, true);
  }, [language]);

  const filteredChats = recentChats.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="w-80 h-full bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/60 flex flex-col transition-colors duration-300 shadow-xl md:shadow-none relative">
      <div className="absolute inset-0 agri-pattern opacity-[0.03] dark:opacity-[0.02] pointer-events-none" />
      <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/50 relative z-10 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="w-8 h-8 rounded-xl overflow-hidden shadow-sm">
            <img
              src="/logo.png"
              alt="KhetSaathiAI"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-extrabold text-xl text-slate-800 dark:text-white tracking-tight">{getTranslation(language, 'siteName')}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onCloseSidebar} className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-3 pt-4 space-y-2 relative z-10">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-between bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-3 rounded-xl font-medium transition-all group shadow-md shadow-emerald-500/20"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/20">
              <Pencil className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold tracking-tight uppercase tracking-widest">{getTranslation(language, 'newChat')}</span>
          </div>
        </button>

        {/* Conditional Chat Search Bar */}
        <AnimatePresence>
          {isSearchActive && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="relative pt-2 overflow-hidden"
            >
              <div className="absolute inset-y-0 left-0 pl-3 pt-2 flex items-center pointer-events-none">
                <Search className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <input
                autoFocus
                type="text"
                placeholder={getTranslation(language, 'searchChatsPlaceholder') || 'Search Chats'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/50 text-sm py-2 pl-9 pr-4 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 outline-none transition-all placeholder:text-slate-400 font-medium h-10 shadow-inner"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 relative z-10">
        <div className="flex items-center justify-between mb-3 px-2 mt-4 ml-1">
          <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
            {getTranslation(language, 'recentChats')}
          </div>
          <button
            onClick={() => setIsSearchActive(!isSearchActive)}
            className={`p-1.5 rounded-lg transition-all ${isSearchActive ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600'}`}
            title={getTranslation(language, 'searchChatsPlaceholder')}
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex items-center justify-between px-3 py-2 mx-1 rounded-xl cursor-pointer transition-all ${activeChatId === chat.id
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              onClick={() => {
                if (editingChatId !== chat.id) onSelectChat(chat.id);
              }}
            >
              <div className="flex items-center gap-3 overflow-hidden flex-1">
                {editingChatId === chat.id ? (
                  <input
                    autoFocus
                    type="text"
                    value={editChatTitle}
                    onChange={(e) => setEditChatTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (editChatTitle.trim() && editChatTitle !== chat.title) onRenameChat(chat.id, editChatTitle);
                        setEditingChatId(null);
                      } else if (e.key === 'Escape') {
                        setEditingChatId(null);
                      }
                    }}
                    onBlur={() => {
                      if (editChatTitle.trim() && editChatTitle !== chat.title) onRenameChat(chat.id, editChatTitle);
                      setEditingChatId(null);
                    }}
                    className="flex-1 min-w-0 bg-transparent border-none focus:outline-none focus:ring-0 p-0 m-0 text-sm font-semibold"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className="truncate text-sm relative top-[1px]">{chat.title}</span>
                )}
              </div>

              <div className="opacity-0 group-hover:opacity-100 flex items-center transition-all">
                {editingChatId !== chat.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditChatTitle(chat.title);
                      setEditingChatId(chat.id);
                    }}
                    className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-all"
                    title={getTranslation(language, 'renameChat')}
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                  }}
                  className="p-1.5 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-all ml-0.5"
                  title={getTranslation(language, 'deleteChat')}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-10 flex flex-col items-center justify-center text-center opacity-50">
            <MessageSquare className="w-8 h-8 mb-2 text-slate-400" />
            <span className="text-xs font-medium text-slate-500">
              {searchQuery ? 'No chats found' : (getTranslation(language, 'noRecentChats') || 'No chats yet')}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 border-t border-slate-200 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/30 space-y-4 relative z-10">
        {/* User Profile */}
        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 hover:border-emerald-500/50 transition-colors cursor-pointer" onClick={onProfileClick}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/50 dark:to-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-lg border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden shrink-0">
              <span className="z-0">{(user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0) || 'U').toUpperCase()}</span>
              {!imgError && getProfilePhoto(user) && (
                <img
                  src={getProfilePhoto(user)!}
                  alt="Profile"
                  className="absolute inset-0 w-full h-full object-cover z-10"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={() => setImgError(true)}
                />
              )}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.displayName?.toUpperCase() || getTranslation(language, 'farmerFallback')}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</span>
            </div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); handleLogout(); }} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all" title={getTranslation(language, 'logout')}>
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleDarkMode}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-all shadow-sm"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-slate-500" />}
            <span className="text-sm">{isDarkMode ? getTranslation(language, 'lightMode') : getTranslation(language, 'darkMode')}</span>
          </button>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 py-3 pl-9 pr-8 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent cursor-pointer transition-all shadow-sm"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
