import { useState, useEffect, useRef } from 'react';
import { User, updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential, deleteUser, sendPasswordResetEmail } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Pencil, Save, X, Loader2, User as UserIcon, Phone, Calendar, MapPin, Home, Globe, Hash, Upload, Key, Eye, EyeOff, Lock, Trash2, AlertTriangle, Mail, ChevronDown } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, updateDoc, getDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { getTranslation } from '../lib/translations';
import { getProfilePhoto } from '../lib/utils';
import { STATE_DISTRICT_MAPPING } from '../lib/locationData';

interface ProfileProps {
  user: User;
  onClose: () => void;
  setToast: (message: string, type: 'success' | 'error') => void;
  language: string;
}

export default function Profile({ user, onClose, setToast, language }: ProfileProps) {
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [photoURL, setPhotoURL] = useState(getProfilePhoto(user) || '');
  const [mobile, setMobile] = useState('');
  const [dob, setDob] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [savedPassword, setSavedPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use centralized utilities for rendering

  // Load extra fields from localStorage and Firestore
  useEffect(() => {
    const loadData = async () => {
      // Try Firestore first
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        setMobile(data.mobile || '');
        setDob(data.dob || '');
        setVillage(data.village || '');
        setDistrict(data.district || '');
        setState(data.state || '');
        setPinCode(data.pinCode || '');
        setSavedPassword(data.savedPassword || '');
        
        // Prioritize Firestore photoURL as it's not truncated
        if (data.photoURL) {
          setPhotoURL(data.photoURL);
          localStorage.setItem(`user_photo_${user.uid}`, data.photoURL);
        }
      }

      // Fallback to localStorage for extra fields
      const savedData = localStorage.getItem(`profile_extra_${user.uid}`);
      if (savedData) {
        try {
          const parsed = JSON.parse(savedData);
          if (!mobile) setMobile(parsed.mobile || '');
          if (!dob) setDob(parsed.dob || '');
          if (!village) setVillage(parsed.village || '');
          if (!district) setDistrict(parsed.district || '');
          if (!state) setState(parsed.state || '');
          if (!pinCode) setPinCode(parsed.pinCode || '');
        } catch (e) {
          console.error("Failed to parse saved profile data", e);
        }
      }
    };
    loadData();
  }, [user.uid]);

  const INDIAN_STATES = Object.keys(STATE_DISTRICT_MAPPING);

 const handleDeleteAccount = async () => {
  if (!user) {
    setToast('User not found.', 'error');
    return;
  }

  setIsDeleting(true);

  try {
    // Try deleting directly
    const userRef = doc(db, 'users', user.uid);
    await deleteDoc(userRef);

    await deleteUser(user);
  } catch (error: any) {
    console.error('Error deleting account:', error);

    if (error.code === 'auth/requires-recent-login') {
      try {
        // Force logout so user logs in fresh
        await auth.signOut();

        setToast(
          getTranslation(language, 'loginRenewDelete'),
          'error'
        );

        window.location.reload();

      } catch (e) {
        setToast(getTranslation(language, 'deleteAccountFailed'), 'error');
      }

    } else {
      setToast(
        error.message || 'Failed to delete account.',
        'error'
      );
    }

  } finally {
    setIsDeleting(false);
  }
};

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setImgError(false);
      
      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setToast(getTranslation(language, 'cameraError'), 'error');
        setIsUploading(false);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDimension = 400; // Sufficient for profile icons

          if (width > height) {
            if (width > maxDimension) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            }
          } else {
            if (height > maxDimension) {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Convert to JPEG with 0.7 quality to keep file size very small (well under 1MB)
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setPhotoURL(compressedDataUrl);
          setImgError(false);

          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
          setIsUploading(false);
        };
        img.onerror = () => {
          setToast(getTranslation(language, 'captureError'), 'error');
          setIsUploading(false);
        };
        img.src = event.target?.result as string;
      };
      reader.onerror = () => {
        setToast(getTranslation(language, 'captureError'), 'error');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateFullName = (name: string) => {
    const trimmed = name.trim();
    if (trimmed.length < 3) return getTranslation(language, 'usernameLength');
    if (/[0-9]/.test(trimmed)) return getTranslation(language, 'errorTextOnly');
    return null;
  };

  const formatUsername = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return "";
    return trimmed.toUpperCase();
  };

  const handleDigitChange = (setter: (v: string) => void, length: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= length) setter(val);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow any characters except digits to support regional languages
    const val = e.target.value.replace(/[0-9]/g, '');
    // Only attempt uppercase for Latin characters to avoid potential issues with other scripts, 
    // though .toUpperCase() is generally safe for non-case scripts.
    setDisplayName(val.toUpperCase());
  };

  const handleTextChange = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const userError = validateFullName(displayName);
    if (userError) {
      setToast(userError, 'error');
      return;
    }

    if (mobile && mobile.length !== 10) {
      setToast(getTranslation(language, 'errorMobileDigit'), 'error');
      return;
    }

    if (pinCode && pinCode.length !== 6) {
      setToast(getTranslation(language, 'errorPinDigit'), 'error');
      return;
    }

    setIsLoading(true);
    const formattedName = formatUsername(displayName);

    try {
      // Safety: If photoURL is still too large (possible from previous sessions), compress it now
      let finalPhotoURL = photoURL;
      if (photoURL && photoURL.startsWith('data:image') && photoURL.length > 500000) {
        console.log("Compressing large photo before save...");
        const compressImage = async (dataUrl: string): Promise<string> => {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              let width = img.width;
              let height = img.height;
              const maxDim = 400;
              if (width > height) {
                if (width > maxDim) {
                  height = Math.round((height * maxDim) / width);
                  width = maxDim;
                }
              } else {
                if (height > maxDim) {
                  width = Math.round((width * maxDim) / height);
                  height = maxDim;
                }
              }
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx?.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/jpeg', 0.6));
            };
            img.src = dataUrl;
          });
        };
        finalPhotoURL = await compressImage(photoURL);
        setPhotoURL(finalPhotoURL);
      }

      // Check if username is taken by someone else
      if (formattedName !== user.displayName) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('displayName', '==', formattedName));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setToast(getTranslation(language, 'usernameTaken'), 'error');
          setIsLoading(false);
          return;
        }
      }

      // District validation
      if (state && district) {
        const districtsForState = STATE_DISTRICT_MAPPING[state];
        if (districtsForState && !districtsForState.includes(district)) {
           // If typing is allowed, we might just warn or suggest. 
           // But since it's a datalist, if it's not in the list, it's possibly invalid.
           // However, let's keep it flexible but prioritize the mapping.
        }
      }

      // Always save to Firestore first (fullPhoto)
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName: formattedName,
        photoURL: finalPhotoURL,
        mobile,
        dob,
        village,
        district,
        state,
        pinCode
      });

      // Cache the photo in localStorage
      if (finalPhotoURL) {
        localStorage.setItem(`user_photo_${user.uid}`, finalPhotoURL);
      }

      // Update Firebase Auth profile (with truncated photo if too large)
      const truncatedPhotoURL = finalPhotoURL.length > 2048 ? finalPhotoURL.substring(0, 2048) : finalPhotoURL;
      try {
        await updateProfile(user, {
          displayName: formattedName,
          photoURL: truncatedPhotoURL
        });
      } catch (authErr) {
        console.warn("Auth profile update warning (non-blocking):", authErr);
        // Continue even if auth photo update fails - Firestore has the full version
      }

      setDisplayName(formattedName);
      setToast(getTranslation(language, 'profileUpdated'), 'success');
    } catch (error: any) {
      console.error("Error updating profile:", error);
      setToast(error.message || getTranslation(language, 'profileUpdateFailed'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user.email) return;
    setIsSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setToast(getTranslation(language, 'resetPasswordSuccess'), 'success');
    } catch (error: any) {
      console.error("Error sending reset email:", error);
      setToast(error.message || getTranslation(language, 'resetEmailFailed'), 'error');
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300 relative overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full p-6 md:p-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          {/* Header */}
          <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                <UserIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{getTranslation(language, 'editProfile')}</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-2.5 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-all text-slate-500 dark:text-slate-400"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-8 md:p-10 space-y-10">
            {/* Profile Photo Section */}
            <div className="flex flex-col items-center space-y-6">
              <div className="relative group">
                <div className="relative w-40 h-40 rounded-full overflow-hidden border-8 border-slate-100 dark:border-slate-800 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/50 dark:to-emerald-800/50 flex items-center justify-center shadow-2xl">
                  {isUploading && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                       <Loader2 className="w-8 h-8 text-white animate-spin" />
                    </div>
                  )}

                  <span className="z-0 text-emerald-700 dark:text-emerald-400 font-bold text-6xl">
                    {(displayName?.charAt(0).toUpperCase() || user.email?.charAt(0) || 'U').toUpperCase()}
                  </span>
                  {!imgError && photoURL && (
                    <img 
                      src={photoURL} 
                      alt="Profile" 
                      className="absolute inset-0 w-full h-full object-cover z-10" 
                      referrerPolicy="no-referrer" 
                      crossOrigin="anonymous"
                      onError={() => setImgError(true)} 
                    />
                  )}
                </div>
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 p-2.5 bg-emerald-500 text-white rounded-full shadow-xl border-2 border-white dark:border-slate-900 hover:bg-emerald-600 transition-all hover:scale-110 active:scale-95 z-20"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex flex-col items-center">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'nameLabel')}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <UserIcon className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={displayName}
                    onChange={handleNameChange}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                    placeholder={getTranslation(language, 'namePlaceholder')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'emailLabel')}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Globe className="w-5 h-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/50 text-slate-500 cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'mobileLabel')}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={handleDigitChange(setMobile, 10)}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                    placeholder={getTranslation(language, 'mobilePlaceholder')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'dobLabel')}</label>
                <div className="relative group">
                  <div 
                    onClick={() => {
                      const input = document.getElementById('dob-input') as any;
                      if (input) {
                        if (input.showPicker) {
                          input.showPicker();
                        } else {
                          input.focus();
                        }
                      }
                    }}
                    className="absolute inset-y-0 left-0 pl-4 flex items-center cursor-pointer z-10"
                  >
                    <Calendar className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  </div>
                  <input
                    id="dob-input"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Address Section */}
            <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-500" />
                {getTranslation(language, 'addressDetails')}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'villageCity')}</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Home className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={village}
                      onChange={handleTextChange(setVillage)}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                      placeholder={getTranslation(language, 'villagePlaceholder')}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'state')}</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                      <Globe className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <select
                      value={state}
                      onChange={(e) => {
                        setState(e.target.value);
                        setDistrict(''); // Clear district when state changes
                      }}
                      className="w-full pl-12 pr-10 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="">{getTranslation(language, 'statePlaceholder')}</option>
                      {INDIAN_STATES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'district')}</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                      <MapPin className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <select
                      value={district}
                      onMouseDown={(e) => {
                        if (!state) {
                          e.preventDefault();
                          setToast(getTranslation(language, 'selectStateFirst'), 'error');
                        }
                      }}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full pl-12 pr-10 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="">{getTranslation(language, 'districtPlaceholder')}</option>
                      {state && STATE_DISTRICT_MAPPING[state]?.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">{getTranslation(language, 'pinCode')}</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Hash className="w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={pinCode}
                      onChange={handleDigitChange(setPinCode, 6)}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                      placeholder={getTranslation(language, 'pinCodePlaceholder')}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Password Section */}
            <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-emerald-500" />
                  {getTranslation(language, 'securityPass')}
                </h3>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  type="button"
                  onClick={handleSendResetEmail}
                  disabled={isSendingReset}
                  className="flex-1 p-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl font-bold border border-emerald-500/20 hover:bg-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSendingReset ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
                  {getTranslation(language, 'sendResetEmail')}
                </button>
              </div>

            </div>

            {/* Actions */}
            <div className="pt-10 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                {getTranslation(language, 'deleteAccount')}
              </button>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-4 rounded-2xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
                >
                  {getTranslation(language, 'cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center justify-center px-10 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 shadow-xl shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Save className="w-6 h-6 mr-2" />}
                  {getTranslation(language, 'saveChanges')}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.9 }}
  className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800"
>
  <div className="flex items-center gap-3 text-red-500 mb-6">
    <AlertTriangle className="w-8 h-8" />
    <h3 className="text-2xl font-black tracking-tight">
      {getTranslation(language, 'deleteAccountQuestion')}
    </h3>
  </div>

  <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
    {getTranslation(language, 'deleteAccountWarning')}  
    <br />
    <span className="font-bold text-red-500">
      {getTranslation(language, 'deleteAccountPerm')}
    </span>
  </p>

  <div className="flex gap-4">
    {/* NO Button */}
    <button
      onClick={() => setShowDeleteConfirm(false)}
      className="flex-1 py-4 rounded-2xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
    >
      {getTranslation(language, 'no')}
    </button>

    {/* YES Button */}
    <button
      onClick={handleDeleteAccount}
      disabled={isDeleting}
      className="flex-1 py-4 rounded-2xl font-bold text-white bg-red-500 hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
    >
      {isDeleting ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Trash2 className="w-5 h-5" />
      )}
      {getTranslation(language, 'yesDelete')}
    </button>
  </div>
</motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper icons
function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function AlertCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}
