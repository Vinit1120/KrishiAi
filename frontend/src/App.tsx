import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import HomePage from './components/HomePage';
import { auth } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { preloadLanguage } from './lib/translations';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('khet_app_theme');
    // If no theme is saved, default to false (Light Mode)
    if (savedTheme === null) return false;
    return savedTheme === 'true';
  });

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState(() => localStorage.getItem('khet_language') || 'English');
  const [showLogin, setShowLogin] = useState(false);
  const [translationVersion, setTranslationVersion] = useState(0);

  useEffect(() => {
    const cachedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (cachedUser && token) {
      setUser(JSON.parse(cachedUser));
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const token = await currentUser.getIdToken();
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(currentUser));
          setUser(currentUser);
        } catch (error) {
          console.error("Error getting auth token:", error);
          setUser(null);
        }
      } else {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
      }
    });

  return () => unsubscribe();
}, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }

    localStorage.setItem('khet_app_theme', JSON.stringify(isDarkMode));
  }, [isDarkMode]);
  
  useEffect(() => {
    localStorage.setItem('khet_language', language);
    if (language !== 'English') {
      preloadLanguage(language).then(() => {
        setTranslationVersion(v => v + 1);
      });
    }
  }, [language]);

  if (isLoading) {
    return null;
  }

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {user ? (
        <Dashboard
          isDarkMode={isDarkMode}
          toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          user={user}
          language={language}
          setLanguage={setLanguage}
          translationVersion={translationVersion}
        />
      ) : showLogin ? (
        <Login
          isDarkMode={isDarkMode}
          toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          language={language}
          setLanguage={setLanguage}
          onBack={() => setShowLogin(false)}
          translationVersion={translationVersion}
        />
      ) : (
        <HomePage
          onLoginClick={() => setShowLogin(true)}
          isDarkMode={isDarkMode}
          toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
          language={language}
          setLanguage={setLanguage}
          translationVersion={translationVersion}
        />
      )}
    </div>
  );
}