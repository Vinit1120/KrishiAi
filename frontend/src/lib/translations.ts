/**
 * Translation System using Backend API
 * No more hardcoded translations - everything is dynamic!
 */

// Base English translations (cache)
const API_BASE_URL = window.location.origin;

export async function translateText(text: string, fromLang: string, toLang: string): Promise<string> {
  if (!text.trim()) return "";

  try {
    const response = await fetch(`${API_BASE_URL}/api/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        targetLanguageCode: targetLanguageMapping[toLang] || toLang,
        sourceLanguageCode: fromLang === 'auto' ? 'auto' : (targetLanguageMapping[fromLang] || 'en')
      })
    });

    if (!response.ok) throw new Error(response.statusText);

    const data = await response.json();
    return data.translatedText?.trim() || "";
  } catch (error) {
    console.error("Translation error:", error);
    return text;
  }
}

const targetLanguageMapping: Record<string, string> = {
  'English': 'en',
  'Hindi': 'hi',
  'Hindi (हिन्दी)': 'hi',
};

export const baseTranslations: Record<string, string> = {
  // Authentication
  loginSuccess: 'Login Successfully!',
  resetPasswordSuccess: 'Reset Password Request Successfully sent to your registered email address.',
  userNotExist: 'User does not exist. Please Sign Up first or Continue with Google.',
  accountDeletedSuccess: 'Account Deleted Successfully',
  emptyFieldsError: 'Please enter both email and password.',
  accountCreatedSuccess: 'Account created successfully!',
  authNotEnabled: 'This sign-in method is not enabled.',
  emailAlreadyInUse: 'This email is already registered. Please log in.',
  invalidCredential: 'Invalid email/password.',
  tooManyRequests: 'Too many attempts. Please try again later.',
  userNotFound: 'User does not exist. Please Sign Up first or Continue with Google.',
  emptyEmailReset: 'Please enter your registered email address to reset password.',
  resetEmailFailed: 'Failed to send reset email.',
  profileUpdateFailed: 'Failed to update profile.',
  usernameTaken: 'Username already exists. Please choose another.',
  profileUpdated: 'Profile Successfully Updated',
  usernameSpaces: 'Username cannot contain spaces.',
  usernameLength: 'Username must be between 4 and 20 characters.',
  usernameInvalid: 'Username can only contain letters, numbers, and underscores.',
  forgotPassUserNotExist: 'This email is not registered. Please sign up first.',
  passwordMismatch: 'Passwords do not match.',

  // Navigation & UI
  loginTxt: 'Login',
  signUpTxt: 'Sign Up',
  passwordWord: 'Password',
  emailAddress: 'Email Address',
  continueGoogle: 'Continue with Google',
  orText: 'Or',
  back: 'Back',
  rememberMe: 'Remember Me',
  forgotPassword: 'Forgot Password?',
  createAccount: 'Create Account',
  confirmPassword: 'Confirm Password',
  editProfile: 'Edit Profile',
  changePhoto: 'Change Profile Photo',
  emailLabel: 'Email Address',
  mobileLabel: 'Mobile Number',
  dobLabel: 'Date of Birth',
  addressDetails: 'Address Details',
  villageCity: 'Village/City',
  district: 'District',
  state: 'State',
  pinCode: 'PIN Code',
  nameLabel: 'Full Name',
  namePlaceholder: 'Enter your full name',
  securityPass: 'Security & Password',
  sendResetEmail: 'Send Reset Email',
  deleteAccount: 'Delete Account',
  cancel: 'Cancel',
  saveChanges: 'Save Changes',
  deleteAccountQuestion: 'Delete Account?',
  deleteAccountWarning: 'Are you sure you want to delete your account?',
  deleteAccountPerm: 'This will permanently delete your account.',
  no: 'No',
  yesDelete: 'Yes, Delete',

  // Site Info
  siteName: 'KhetSaathiAI',
  navLanguage: 'Language',
  footerRemote: 'Remote',
  techNLP: 'NLP',
  techML: 'Machine Learning',
  techAPI: 'API Integration',
  techPython: 'Python',
  techTF: 'TensorFlow',
  techMobileNet: 'MobileNetV2',

  // How It Works
  howItWorksTitle: 'How It Works',
  howItWorksDesc: 'Experience our intelligent workflow that transforms crop care with cutting-edge AI technology.',
  hiwStep1Title: 'Upload Crop Image',
  hiwStep1Desc: 'Take a photo of your crop using your mobile phone in the field.',
  hiwStep2Title: 'AI Analysis',
  hiwStep2Desc: 'Our AI analyzes the crop image to detect diseases or issues.',
  hiwStep3Title: 'Get Smart Recommendations',
  hiwStep3Desc: 'Receive instant treatment and fertilizer suggestions.',

  // Chat & Sidebar
  newChat: 'New Chat',
  recentChats: 'Recent Conversations',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  logout: 'Logout',
  heroTitle: 'KhetSaathiAI',
  heroSubtitle: 'Your Intelligent Farming Assistant',
  featuresTitle: 'Farming Modules',
  chatPlaceholder: 'Ask your farming assistant...',
  startChat: 'Start a conversation',
  startChatDesc: 'Ask me anything about farming, crops, weather, or market prices. I\'m here to help!',
  noRecentChats: 'No recent chats',
  searchChatsPlaceholder: 'Search Chats',
  showSuggestions: 'Show Suggestions',

  // Login/Signup Variants
  emailLogin: 'Continue with Email',
  googleLogin: 'Continue with Google',
  signUp: 'Sign Up',
  login: 'Login',
  email: 'Email Address',
  password: 'Password',
  or: 'Or',
  readAloud: 'Read Aloud',
  stopReading: 'Stop Reading',
  listenBtn: 'Listen',
  stopBtn: 'Stop',
  copyBtn: 'Copy',
  shareBtn: 'Share',
  saveBtn: 'Save',
  cancelBtn: 'Cancel',
  recommendedQuestionPrefix: 'Suggestions',

  // Toast Messages
  toastSuccess: 'Success',
  toastAttention: 'Attention',

  // Features/Modules
  modCropRecTitle: 'Crop Recommendation',
  modCropRecDesc: 'Get AI suggestions based on your soil and region data.',
  modCropRotTitle: 'Crop Rotation Advisory',
  modCropRotDesc: 'Plan beneficial crop cycles for better yield and soil health.',
  modWeatherTitle: 'Weather Alerts',
  modWeatherDesc: 'Real-time local forecasts and severe weather warnings.',
  modDiseaseFertilizerTitle: 'Disease Detection & Fertilizer Prediction',
  modDiseaseFertilizerDesc: 'AI-powered disease detection from crop photos and personalized fertilizer recommendations for optimal growth.',
  modMandiTitle: 'Mandi Price Prediction',
  modMandiDesc: 'Track current and predicted future prices in local markets.',
  modCropHealthTitle: 'Crop Health Analysis',
  modCropHealthDesc: 'Comprehensive health monitoring of your crops using drone imagery and AI.',
  modChatbotTitle: 'AI Chatbot',
  modChatbotDesc: '24/7 farmer support in multiple regional languages.',
  modSmartIrrigationTitle: 'Smart Irrigation System',
  modSmartIrrigationDesc: 'Automated water management based on soil moisture sensors and weather data.',
  modAgriAdvisoryTitle: 'Agricultural Advisory',
  modAgriAdvisoryDesc: 'Expert advice on farming practices, pest control, and yield optimization.',
  modTranslatorTitle: 'Multilingual Translator',
  modTranslatorDesc: 'Translate farming terms and advice between regional languages.',
  modDiseaseTitle: 'Disease Detection',
  modDiseaseDesc: 'Identify crop diseases instantly using AI from uploaded photos.',

  // Hero Section
  heroBadge: 'Smart Solutions for Modern Farming',
  heroTitleMain: 'Empowering Indian Agriculture with',
  heroTitleHighlight: 'AI Technology',
  heroSubtitleLong: 'Join the revolution in farming. KhetSaathiAI brings advanced artificial intelligence, real-time data, and expert insights directly to your fingertips to maximize yield and profitability.',
  heroCTA: 'Get Started',
  heroCTASecondary: 'Learn More',
  excellentHealth: 'Excellent +12%',

  // Features Section
  featuresSectionTitle: 'Powerful Features for Smart Farming',
  featuresSectionDesc: 'Everything you need to manage your farm efficiently, powered by state-of-the-art Artificial Intelligence.',
  servicesSectionTitle: 'Our Premium Services',
  servicesSectionDesc: 'Comprehensive agricultural solutions tailored to your specific needs.',
  techSectionTitle: 'Powered by Advanced Technology',
  techSectionDesc: 'Built with the latest tools and frameworks to ensure accuracy and reliability.',

  // CTA Section
  ctaTitle: 'Join the Future of Farming with KhetSaathiAI',
  ctaDesc: 'Experience the power of AI in agriculture. Increase your yield, reduce costs, and make data-driven decisions today.',
  ctaButton: 'Get Started Now',

  // Footer
  footerDesc: 'Empowering farmers with artificial intelligence and smart agricultural solutions for a sustainable future.',
  footerLinksTitle: 'Quick Links',
  footerLegalTitle: 'Legal',
  footerContactTitle: 'Contact Us',
  home: 'Home',
  features: 'Features',
  services: 'Services',
  about: 'About',
  aboutUs: 'About Us',
  contact: 'Contact',
  privacyPolicy: 'Privacy Policy',
  termsOfService: 'Terms of Service',
  cookiePolicy: 'Cookie Policy',
  getStarted: 'Get Started',

  // Camera & Upload
  camera: 'Camera',
  uploadImage: 'Upload Image',
  selectImage: 'Select Image',
  quickScan: 'Quick Scan',
  sampleImages: 'Sample Images',

  // Chat Management
  renameChat: 'Rename chat',
  deleteChat: 'Delete chat',
  deleteChatSuccess: 'Chat deleted successfully',
  deleteChatFailed: 'Failed to delete chat',
  renameChatFailed: 'Failed to rename chat',

  // Voice & AI
  voiceAssistantTitle: 'KhetSathi Mitra Voice Assistant',
  farmerFallback: 'FARMER',
  moduleIntro: 'Namaste! I am your KhetSaathiAI assistant. I am ready to help you with **{module}**. Please describe your query or upload an image if needed. (Note: ML models integration is in progress).',
  imageUploadedMsg: 'I have uploaded an image for analysis.',

  // Placeholders
  mobilePlaceholder: 'Enter mobile number',
  villagePlaceholder: 'Village or City',
  districtPlaceholder: 'District',
  statePlaceholder: 'Type or select state',
  pinCodePlaceholder: 'PIN Code',
  selectStateFirst: 'Please select state first',

  // Analysis & Results
  analysisComplete: 'Analysis Complete',
  runningAI: 'Running AI Models...',
  listening: 'Listening...',
  thinking: 'Thinking...',
  speaking: 'Speaking...',
  speechRecognitionUnsupported: 'Speech recognition is not supported in this browser.',

  // Weather & Crop Health
  partlyCloudy: 'Partly Cloudy',
  locationUdaipur: 'Udaipur, Rajasthan',
  soilMoisture: 'Soil Moisture',
  nitrogenLevel: 'Increase Nitrogen levels',
  humidity: 'Humidity',
  wind: 'Wind',
  uvIndex: 'UV Index',
  rainProb: 'Rain Prob.',
  forecastTitle: '7-Day Forecast',
  weatherLabel: 'Weather',
  cropHealthLabel: 'Crop Health',

  // Disease & Fertilizer Results
  diseaseResult: 'Detected Disease',
  fertilizerResult: 'Recommended Fertilizer',
  descriptionResult: 'Description',
  treatmentResult: 'Treatment Plan',
  lateBlightResult: 'Potato Late Blight',
  fungicideResult: 'Use Copper Oxychloride fungicide',
  ureaResult: 'Urea (46% Nitrogen)',
  doseResult: '45-50 kg per acre',
  diseaseDescResult: 'This is a fungal disease that affects potato leaves and stems.',
  fertilizerDescResult: 'Recommended dose for optimal growth in nitrogen-deficient soil.',

  // Status & Messages
  comingSoon: 'Feature UI Coming Soon',
  confidence: 'Confidence',
  primaryFactor: 'Primary Factor',
  recommendationLabel: 'Recommendation',
  aiPowered: 'AI Powered',
  smartAgri: 'Smart Agricultural Intelligence',
  accountDeleted: 'Account Deleted Successfully',
  authFailed: 'Authentication failed',
  cooldownPrefix: 'Wait',
  cooldownSuffix: 's before next attempt.',
  resetPasswordBtn: 'Reset Password',
  mitraTitle: 'KhetSaathiAi Mitra',
  online: 'Online',

  // Password Validation
  passLength: 'Password must be at least 8 characters.',
  passUpper: 'Password must contain at least one uppercase letter.',
  passLower: 'Password must contain at least one lowercase letter.',
  passNumber: 'Password must contain at least one number.',
  passSpecial: 'Password must contain at least one special character.',

  // API & Errors
  apiKeyMissing: 'Gemini API Key is missing. Please set VITE_GEMINI_API_KEY in your .env file.',
  invalidApiKey: 'Invalid API Key. Please check your Gemini API key in the .env file.',
  aiConnectionError: "I'm sorry, I am having trouble connecting to my knowledge base right now. Please check your internet or API key and try again.",
  cameraError: 'Camera access denied or no camera found.',
  captureError: 'Failed to capture image. Please try again.',
  clearImageInstruction: 'Please provide a clear image of the crop or leaf for accurate AI analysis.',
  analysisFindings: 'Based on the data provided, here are the initial findings. (Note: This is a UI prototype, real ML integration will follow.)',
  featureComingSoonFull: 'We are currently designing the specialized UI for this feature. In the meantime, you can use the AI Chatbot for assistance.',

  // Profile & Account
  profile: 'Profile',
  maxImagesError: 'You can upload only 3 images',

  // Validation Errors
  errorMobileDigit: 'Mobile number must be exactly 10 digits.',
  errorPinDigit: 'PIN code must be exactly 6 digits.',
  errorTextOnly: 'Only letters are allowed in this field.',
  loginRenewDelete: 'Please login again and delete your account.',
  deleteAccountFailed: 'Failed to delete account.',
  resetPassSuccess: 'Reset password email sent successfully.',
  profileUpdateSuccess: 'Profile updated successfully.',

  // Compact Dashboard
  welcomeMsg: 'Namaste! I am KhetSaathiAI. How can I help you today?',
  cropRecPrompt: 'You selected Crop Recommendation. Please enter your soil details (N-P-K levels, pH, rainfall).',
  cropRotPrompt: 'You selected Crop Rotation Advisory. What was your previous crop and current soil condition?',
  weatherPrompt: 'You selected Weather Alerts. Please enter your city or PIN code for real-time agricultural alerts.',
  diseasePrompt: 'You selected Disease Detection. Please upload an image of your crop leaf or describe the symptoms.',
  mandiPrompt: 'You selected Mandi Price Prediction. Which crop and region are you interested in?',
  chatInputPlaceholder: 'Describe your query or ask for advice...',
  copy: 'Copy',
  share: 'Share',
  speak: 'Speak',
  imageCopied: 'Image copied',
};

// Translation cache to reduce API calls
const translationCache = new Map<string, Map<string, string>>();

// Initialize cache for English
translationCache.set('English', new Map(Object.entries(baseTranslations)));

/**
 * Supported languages for translation
 */
export interface Language {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechCode: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechCode: 'hi-IN' },
];

export const getLanguageOptions = () => SUPPORTED_LANGUAGES.map(l => l.name === 'English' ? 'English' : `${l.name} (${l.nativeName})`);

export const getLanguageFromOption = (optionStr: string): Language => {
  if (optionStr === 'English') return SUPPORTED_LANGUAGES.find(l => l.code === 'en')!;
  return SUPPORTED_LANGUAGES.find(l => `${l.name} (${l.nativeName})` === optionStr) || SUPPORTED_LANGUAGES[0];
};

/**
 * Translate a key to the target language 
 */
export const translate = async (
  key: string,
  targetLanguage: string = 'English'
): Promise<string> => {
  if (targetLanguage === 'English') return baseTranslations[key] || key;

  if (translationCache.has(targetLanguage) && translationCache.get(targetLanguage)!.has(key)) {
    return translationCache.get(targetLanguage)!.get(key)!;
  }

  const englishText = baseTranslations[key] || key;
  const targetCode = targetLanguageMapping[targetLanguage] || getLanguageFromOption(targetLanguage).code;

  try {
    const res = await fetch(`${API_BASE_URL}/api/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: englishText, targetLanguageCode: targetCode })
    });
    const data = await res.json();
    const translatedText = data.translatedText || englishText;

    if (!translationCache.has(targetLanguage)) translationCache.set(targetLanguage, new Map());
    translationCache.get(targetLanguage)!.set(key, translatedText);

    return translatedText;
  } catch (error) {
    return englishText;
  }
};

/**
 * Batch translate multiple keys
 */
export const translateBatch = async (
  keys: string[],
  targetLanguage: string = 'English'
): Promise<Record<string, string>> => {
  if (targetLanguage === 'English') {
    const results: Record<string, string> = {};
    keys.forEach(key => results[key] = baseTranslations[key] || key);
    return results;
  }

  const targetCode = targetLanguageMapping[targetLanguage] || getLanguageFromOption(targetLanguage).code;
  const results: Record<string, string> = {};

  // Chunking to avoid massive request bodies
  const chunkSize = 50;
  for (let i = 0; i < keys.length; i += chunkSize) {
    const chunkKeys = keys.slice(i, i + chunkSize);
    const textsObject: Record<string, string> = {};
    chunkKeys.forEach(k => textsObject[k] = baseTranslations[k]);

    try {
      const res = await fetch(`${API_BASE_URL}/api/translate-batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: textsObject, targetLanguageCode: targetCode })
      });
      const data = await res.json();
      const translatedMap = data.translations || {};

      chunkKeys.forEach(k => {
        const txt = translatedMap[k] || baseTranslations[k];
        results[k] = txt;
        if (!translationCache.has(targetLanguage)) translationCache.set(targetLanguage, new Map());
        translationCache.get(targetLanguage)!.set(k, txt);
      });
    } catch (e) {
      chunkKeys.forEach(k => results[k] = baseTranslations[k]);
    }
  }
  return results;
};

/**
 * Manually initialize critical translations to ensure speed and 100% Hindi accuracy
 */
if (!translationCache.has('Hindi')) {
  translationCache.set('Hindi', new Map());
}
if (!translationCache.has('Hindi (हिन्दी)')) {
  translationCache.set('Hindi (हिन्दी)', new Map());
}

[translationCache.get('Hindi'), translationCache.get('Hindi (हिन्दी)')].forEach(cache => {
  if (cache) {
    cache.set('searchChatsPlaceholder', 'चैट खोजें');
    cache.set('newChat', 'नई चैट');
    cache.set('recentChats', 'हाल की बातचीत');
    cache.set('navLanguage', 'भाषा');
    cache.set('darkMode', 'डार्क मोड');
    cache.set('lightMode', 'लाइट मोड');
    cache.set('logout', 'लॉगआउट');
    cache.set('loginSuccess', 'सफलतापूर्वक लॉग इन हुआ');
    cache.set('login', 'लॉगिन');
    cache.set('farmerFallback', 'किसान');
    cache.set('suggestions', 'सुझाव');
    cache.set('recommendedQuestionPrefix', 'सुझाव');
    cache.set('showSuggestions', 'सुझाव दिखाएं');
    cache.set('invalidCredential', 'अमान्य ईमेल/पासवर्ड।');
    cache.set('userNotFound', 'उपयोगकर्ता मौजूद नहीं। कृपया पहले साइन अप करें या गूगल के साथ जारी रखें।');
    cache.set('userNotExist', 'उपयोगकर्ता मौजूद नहीं। कृपया पहले साइन अप करें या गूगल के साथ जारी रखें।');
    cache.set('toastSuccess', 'सफलता');
    cache.set('toastAttention', 'ध्यान दें');
    cache.set('accountCreatedSuccess', 'खाता सफलतापूर्वक बनाया गया!');
    cache.set('resetPasswordSuccess', 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेज दिया गया है।');
    cache.set('profileUpdated', 'प्रोफ़ाइल अपडेट हो गई है');
    cache.set('loginSuccess', 'सफलतापूर्वक लॉग इन हुआ');
    cache.set('accountDeletedSuccess', 'खाता सफलतापूर्वक हटा दिया गया');
    cache.set('emptyFieldsError', 'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।');
    cache.set('authNotEnabled', 'यह साइन-इन विधि सक्षम नहीं है।');
    cache.set('emailAlreadyInUse', 'यह ईमेल पहले से पंजीकृत है। कृपया लॉगिन करें।');
    cache.set('tooManyRequests', 'बहुत अधिक प्रयास। कृपया बाद में पुनः प्रयास करें।');
    cache.set('emptyEmailReset', 'पासवर्ड रीसेट के लिए कृपया अपना पंजीकृत ईमेल दर्ज करें।');
    cache.set('resetEmailFailed', 'रीसेट ईमेल भेजने में विफल रहा।');
    cache.set('forgotPassUserNotExist', 'यह ईमेल पंजीकृत नहीं है। पहले साइन अप करें।');
    cache.set('passwordMismatch', 'पासवर्ड मेल नहीं खाते।');
    cache.set('passLength', 'पासवर्ड कम से कम 8 अक्षर का होना चाहिए।');
    cache.set('passUpper', 'पासवर्ड में कम से कम एक बड़ा अक्षर होना चाहिए।');
    cache.set('passLower', 'पासवर्ड में कम से कम एक छोटा अक्षर होना चाहिए।');
    cache.set('passNumber', 'पासवर्ड में कम से कम एक अंक होना चाहिए।');
    cache.set('passSpecial', 'पासवर्ड में कम से कम एक विशेष चिह्न होना चाहिए।');
    cache.set('authFailed', 'प्रमाणीकरण विफल। कृपया पुनः प्रयास करें।');
    cache.set('createAccount', 'खाता बनाएं');
    cache.set('sendResetEmail', 'रीसेट ईमेल भेजें');
    cache.set('modCropRecTitle', 'फसल अनुशंसा');
    cache.set('modCropRotTitle', 'फसल चक्र सलाहकार');
    cache.set('modWeatherTitle', 'मौसम अलर्ट');
    cache.set('modDiseaseFertilizerTitle', 'रोग पहचान और उर्वरक');
    cache.set('modMandiTitle', 'मंडी भाव भविष्यवाणी');
    cache.set('modChatbotTitle', 'एआई चैटबॉट');
    cache.set('welcomeMsg', 'नमस्ते! मैं खेतसाथी एआई हूँ। मैं आज आपकी क्या मदद कर सकता हूँ?');
    cache.set('chatPlaceholder', 'अपने खेती सहायक से पूछें...');
    cache.set('newChat', 'नई चैट');
    cache.set('recentChats', 'हाल की बातचीत');
    cache.set('logout', 'लॉगआउट');
    cache.set('darkMode', 'डार्क मोड');
    cache.set('lightMode', 'लाइट मोड');
    cache.set('loginTxt', 'लॉगिन');
    cache.set('signUpTxt', 'साइन अप');
    cache.set('googleLogin', 'गूगल के साथ जारी रखें');
    cache.set('continueGoogle', 'गूगल के साथ जारी रखें');
    cache.set('emailAddress', 'ईमेल पता');
    cache.set('passwordWord', 'पासवर्ड');
    cache.set('confirmPassword', 'पासवर्ड की पुष्टि करें');
    cache.set('rememberMe', 'मुझे याद रखें');
    cache.set('forgotPassword', 'पासवर्ड भूल गए?');
    cache.set('orText', 'या');
    cache.set('back', 'पीछे');
    cache.set('heroTitleMain', 'एआई संचालित कृषि का भविष्य');
    cache.set('heroTitleHighlight', 'तकनीक के साथ');
    cache.set('heroSubtitleLong', 'खेतसाथी एआई के साथ खेती की अपनी क्षमता को बढ़ाएं। सटीक डेटा और उन्नत तकनीक के साथ अपनी पैदावार को अधिकतम करें।');
    cache.set('heroCTA', 'शुरू करें');
    cache.set('heroCTASecondary', 'अधिक जानें');
    cache.set('weatherLabel', 'मौसम');
    cache.set('cropHealthLabel', 'फसल स्वास्थ्य');
    cache.set('excellentHealth', 'उत्कृष्ट +12%');
    cache.set('servicesSectionTitle', 'हमारी सेवाएं');
    cache.set('howItWorksTitle', 'यह कैसे काम करता है');
    cache.set('featuresSectionTitle', 'शक्तिशाली विशेषताएं');
    cache.set('home', 'होम');
    cache.set('features', 'विशेषताएं');
    cache.set('services', 'सेवाएं');
    cache.set('aboutUs', 'हमारे बारे में');
    cache.set('contact', 'संपर्क');
    cache.set('siteName', 'खेतसाथी एआई');
  }
});

export const getTranslation = (targetLanguage: string = 'English', key: string): string => {
  if (targetLanguage === 'English') return baseTranslations[key] || key;

  // Try exact cache lookup
  const langCache = translationCache.get(targetLanguage);
  if (langCache && langCache.has(key)) return langCache.get(key)!;

  // Fallback: try alternate Hindi key formats
  if (targetLanguage === 'Hindi' || targetLanguage === 'Hindi (हिन्दी)') {
    const altKey = targetLanguage === 'Hindi' ? 'Hindi (हिन्दी)' : 'Hindi';
    const altCache = translationCache.get(altKey);
    if (altCache && altCache.has(key)) return altCache.get(key)!;
  }

  return baseTranslations[key] || key;
};

export const preloadLanguage = async (targetLanguage: string, force: boolean = false): Promise<void> => {
  if (targetLanguage === 'English') return;
  if (!force && translationCache.has(targetLanguage) && translationCache.get(targetLanguage)!.size >= Object.keys(baseTranslations).length) return;

  try {
    const keys = Object.keys(baseTranslations);
    await translateBatch(keys, targetLanguage);
  } catch (error) {
    console.error('Failed to preload language:', error);
  }
};

export const getSpeechLangCode = (language: string): string => {
  return getLanguageFromOption(language).speechCode;
};
