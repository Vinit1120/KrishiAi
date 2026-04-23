import { Mail, Lock, Moon, Sun, Loader2, Globe, ArrowRight, CheckCircle2, KeyRound, User as UserIcon, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { auth, googleProvider, db } from '../firebase';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation, getLanguageOptions } from '../lib/translations';

const Typewriter = ({ text, delay = 100, pause = 3000 }: { text: string, delay?: number, pause?: number }) => {
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timeout: any;
    if (!isDeleting && currentText === text) {
      timeout = setTimeout(() => setIsDeleting(true), pause);
    } else if (isDeleting && currentText === '') {
      timeout = setTimeout(() => setIsDeleting(false), 500);
    } else {
      const nextText = isDeleting
        ? text.substring(0, currentText.length - 1)
        : text.substring(0, currentText.length + 1);

      timeout = setTimeout(() => setCurrentText(nextText), isDeleting ? delay / 2 : delay);
    }
    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, text, delay, pause]);

  return <span>{currentText}</span>;
};

interface LoginProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  onBack: () => void;
  translationVersion?: number;
}

const LANGUAGES = getLanguageOptions();

export default function Login({ isDarkMode, toggleDarkMode, language, setLanguage, onBack, translationVersion }: LoginProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'success' | 'error' | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);

  // Login attempt limiting
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [cooldownTime, setCooldownTime] = useState(0);

  const BACKGROUND_IMAGES = [
    'https://images.unsplash.com/photo-1592919016327-51968884827f?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1590682680695-43b964a3ae17?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?q=80&w=2070&auto=format&fit=crop'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // Run ONCE on mount to restore remembered email — NOT on language change
  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
    }
    if (localStorage.getItem('deleteSuccessMessage')) {
      setError(getTranslation(language, 'accountDeletedSuccess'));
      localStorage.removeItem('deleteSuccessMessage');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (cooldownTime > 0) {
      const timer = setInterval(() => {
        setCooldownTime((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [cooldownTime]);


  const formatUsername = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    return trimmed.toUpperCase();
  };

  const normalizeEmail = (email: string): string => {
    return email.trim().toLowerCase();
  };

  const validatePassword = (pass: string) => {
    if (pass.length < 8) return getTranslation(language, 'passLength');
    if (!/[A-Z]/.test(pass)) return getTranslation(language, 'passUpper');
    if (!/[a-z]/.test(pass)) return getTranslation(language, 'passLower');
    if (!/[0-9]/.test(pass)) return getTranslation(language, 'passNumber');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass)) return getTranslation(language, 'passSpecial');
    return null;
  };




  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    setStatus(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      if (!user) return;

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const username =
          user.email?.split("@")[0].toUpperCase() || "USER";

        await setDoc(userRef, {
          email: user.email?.toLowerCase(),
          uid: user.uid,
          displayName: username,
          role: "user",
          createdAt: serverTimestamp()
        });

        await updateProfile(user, {
          displayName: username
        });
      }

      const token = await user.getIdToken();
      localStorage.setItem("token", token);
      localStorage.setItem("loginSuccessMessage", "true");

    } catch (err: any) {

      console.error(err);

      setStatus("error");

      setError(
        err.message ||
        getTranslation(language, "authFailed")
      );

    }

    setIsLoading(false);
  };

  const handleAuthError = (err: any) => {
    setStatus('error');
    if (err.code === 'auth/operation-not-allowed') {
      setError(getTranslation(language, 'authNotEnabled'));
    } else if (err.code === 'auth/email-already-in-use') {
      setError(getTranslation(language, 'emailAlreadyInUse'));
      setIsSignUp(false);
    } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
      setError(getTranslation(language, 'invalidCredential'));
      handleLoginAttempt();
    } else if (err.code === 'auth/too-many-requests') {
      setError(getTranslation(language, 'tooManyRequests'));
    } else if (err.code === 'auth/user-not-found') {
      setError(getTranslation(language, 'userNotFound'));
      setIsSignUp(true);
    } else {
      setError(err.message || getTranslation(language, 'authFailed'));
    }
  };

  const handleLoginAttempt = () => {
    const newAttempts = loginAttempts + 1;
    setLoginAttempts(newAttempts);
    if (newAttempts >= 3) {
      setCooldownTime(10);
      setLoginAttempts(0);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {

    e.preventDefault();

    if (cooldownTime > 0) return;

    setError(null);
    setStatus(null);

    const targetEmail =
      email.trim().toLowerCase();

    if (!targetEmail || !password) {

      setStatus("error");

      setError(
        getTranslation(
          language,
          "emptyFieldsError"
        )
      );

      return;
    }

    setIsLoading(true);

    try {

      if (isSignUp) {

        const passError =
          validatePassword(password);

        if (passError) {

          setStatus("error");
          setError(passError);
          setIsLoading(false);
          return;
        }

        if (password !== confirmPassword) {

          setStatus("error");

          setError(
            getTranslation(
              language,
              "passwordMismatch"
            )
          );

          setIsLoading(false);
          return;
        }

        const userCredential =
          await createUserWithEmailAndPassword(
            auth,
            targetEmail,
            password
          );

        const user = userCredential.user;
        const token = await user.getIdToken();
        localStorage.setItem("token", token);

        const username =
          targetEmail
            .split("@")[0]
            .toUpperCase();

        await updateProfile(user, {
          displayName: username
        });

        await setDoc(
          doc(db, "users", user.uid),
          {
            email: targetEmail,
            uid: user.uid,
            displayName: username,
            role: "user",
            createdAt: serverTimestamp()
          }
        );

        setStatus("success");

        setError(
          getTranslation(
            language,
            "accountCreatedSuccess"
          )
        );

        setIsSignUp(false);

      }

      else {
        // Manual Login Flow
        await setPersistence(
          auth,
          rememberMe
            ? browserLocalPersistence
            : browserSessionPersistence
        );

        // Check if user exists in Firestore first for refined error messages
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", targetEmail));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setStatus("error");
          setError(getTranslation(language, "userNotFound"));
          setIsLoading(false);
          return;
        }

        try {
          const userCredential = await signInWithEmailAndPassword(
            auth,
            targetEmail,
            password
          );

          const token = await userCredential.user.getIdToken();
          localStorage.setItem("token", token);

          if (rememberMe) {
            localStorage.setItem("remembered_email", targetEmail);
          }

          localStorage.setItem("loginSuccessMessage", "true");
        } catch (err: any) {
          console.error("Login attempt failed:", err);
          setStatus("error");

          if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
            setError(getTranslation(language, "invalidCredential"));
            handleLoginAttempt();
          } else if (err.code === "auth/too-many-requests") {
            setError(getTranslation(language, "tooManyRequests"));
          } else {
            setError(err.message || getTranslation(language, "authFailed"));
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setError(err.message || getTranslation(language, "authFailed"));
    }

    setIsLoading(false);
  };

  const handleStartPasswordReset = async () => {

    const targetEmail = email.trim().toLowerCase();

    if (!targetEmail) {
      setStatus("error");
      setError(getTranslation(language, "emptyEmailReset"));
      return;
    }

    setIsLoading(true);
    setError(null);
    setStatus(null);

    try {
      // ✅ Step 1: Check if email exists in Firestore FIRST
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", targetEmail));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // ❌ Email not in Firestore → Do NOT send reset email, show error
        setStatus("error");
        setError(getTranslation(language, "forgotPassUserNotExist"));
        setIsLoading(false);
        return;
      }

      // ✅ Step 2: Email exists → Send the reset email
      await sendPasswordResetEmail(auth, targetEmail);

      // ✅ Step 3: Show SUCCESS popup
      setStatus("success");
      setError(getTranslation(language, "resetPasswordSuccess"));

    } catch (err: any) {
      console.error("Password reset error:", err);
      setStatus("error");
      setError(err.message || getTranslation(language, "resetEmailFailed"));
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center relative overflow-y-auto bg-slate-50 dark:bg-[#0f172a] transition-colors duration-500 font-sans py-10">
      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
            -webkit-box-shadow: 0 0 0 30px ${isDarkMode ? '#0f172a' : '#f8fafc'} inset !important;
            -webkit-text-fill-color: ${isDarkMode ? 'white' : '#0f172a'} !important;
            border-radius: 1rem;
            transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={bgIndex}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.7, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${BACKGROUND_IMAGES[bgIndex]}')` }}
          />
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-slate-50/70 to-slate-100/80 dark:from-emerald-900/10 dark:via-slate-900/60 dark:to-slate-950 pointer-events-none" />

      <div className="absolute top-6 left-6 z-20">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/20 text-slate-800 dark:text-white hover:bg-white/70 dark:hover:bg-white/20 transition-all shadow-lg text-sm font-medium"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          {getTranslation(language, 'back')}
        </button>
      </div>

      <div className="absolute top-6 right-6 flex items-center gap-3 z-20">
        <div className="relative">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="appearance-none bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/20 text-slate-800 dark:text-white py-2 pl-4 pr-8 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-lg"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                {lang}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={toggleDarkMode}
          className="p-2.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/20 text-slate-800 dark:text-white hover:bg-white/70 dark:hover:bg-white/20 transition-all shadow-lg"
        >
          {isDarkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10 px-4"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl mb-6 shadow-xl shadow-emerald-500/20 border border-white/20 overflow-hidden">
            <img
              src="/logo.png"
              alt="KhetSaathiAi Logo"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 tracking-tight min-h-[56px] flex items-center justify-center bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-green-500 to-indigo-500">
            <Typewriter text={getTranslation(language, 'siteName')} />
          </h1>
          <p className="text-slate-600 dark:text-emerald-100/80 text-lg font-medium min-h-[28px]">
            <Typewriter text={getTranslation(language, 'heroSubtitle')} />
          </p>
        </div>

        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[2.5rem] p-8 shadow-2xl border border-white/40 dark:border-slate-700/50">
          <AnimatePresence mode="wait">
            {cooldownTime > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-600 dark:text-amber-400 text-sm font-bold flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5" />
                <span>{getTranslation(language, 'cooldownPrefix')} {cooldownTime}{getTranslation(language, 'cooldownSuffix')}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`mb-6 p-4 rounded-2xl text-sm font-medium flex flex-col gap-3 ${status === 'success'
                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                  : "bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
                  }`}
              >
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => { setIsSignUp(false); setError(null); setStatus(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${!isSignUp ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}
            >
              {getTranslation(language, 'loginTxt')}
            </button>
            <button
              type="button"
              onClick={() => { setIsSignUp(true); setError(null); setStatus(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isSignUp ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500'}`}
            >
              {getTranslation(language, 'signUpTxt')}
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <div className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder={getTranslation(language, 'emailAddress')}
                  required
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-4 bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder={getTranslation(language, 'passwordWord')}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {isSignUp && (
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-4 bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder={getTranslation(language, 'confirmPassword')}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded-md peer-checked:bg-emerald-500 peer-checked:border-emerald-500 transition-all"></div>
                  <CheckCircle2 className="absolute inset-0 w-5 h-5 text-white scale-0 peer-checked:scale-75 transition-transform" />
                </div>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-emerald-500 transition-colors">{getTranslation(language, 'rememberMe')}</span>
              </label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={handleStartPasswordReset}
                  className="text-sm font-bold text-emerald-500 hover:text-emerald-400"
                >
                  {getTranslation(language, 'forgotPassword')}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || cooldownTime > 0}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin mx-auto" />
              ) : (
                <div className="flex items-center justify-center gap-2">
                  {isSignUp ? getTranslation(language, 'createAccount') : getTranslation(language, 'loginTxt')}
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          <div className="mt-8">
            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-slate-200 dark:border-white/10"></div>
              <span className="absolute px-4 bg-white dark:bg-slate-900 text-slate-400 text-sm font-medium">
                {getTranslation(language, 'orText')}
              </span>
            </div>

            <div className="mt-6">
              <button
                onClick={handleGoogleLogin}
                disabled={isLoading || cooldownTime > 0}
                className="w-full flex items-center justify-center px-4 py-4 border border-slate-200 dark:border-white/10 rounded-2xl bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-900 dark:text-white font-bold transition-all active:scale-95 shadow-sm"
              >
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                {getTranslation(language, 'continueGoogle')}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
