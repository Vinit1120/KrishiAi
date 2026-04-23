const fs = require('fs');

let fileContent = fs.readFileSync('./src/lib/translations.ts', 'utf8');

const additionalKeys = {
  'English': {
    back: 'Back', rememberMe: 'Remember Me', forgotPassword: 'Forgot Password?',
    createAccount: 'Create Account', confirmPassword: 'Confirm Password',
    editProfile: 'Edit Profile', changePhoto: 'Change Profile Photo', emailLabel: 'Email Address',
    mobileLabel: 'Mobile Number', dobLabel: 'Date of Birth', addressDetails: 'Address Details',
    villageCity: 'Village/City', district: 'District', state: 'State', pinCode: 'PIN Code',
    securityPass: 'Security & Password', sendResetEmail: 'Send Reset Email', deleteAccount: 'Delete Account',
    cancel: 'Cancel', saveChanges: 'Save Changes', deleteAccountQuestion: 'Delete Account?',
    deleteAccountWarning: 'Are you sure you want to delete your account?', deleteAccountPerm: 'This will permanently delete your account.',
    no: 'No', yesDelete: 'Yes, Delete'
  },
  'Hindi (हिन्दी)': {
    back: 'पीछे', rememberMe: 'मुझे याद रखें', forgotPassword: 'पासवर्ड भूल गए?',
    createAccount: 'खाता बनाएं', confirmPassword: 'पासवर्ड की पुष्टि करें',
    editProfile: 'प्रोफाइल सम्पादित करें', changePhoto: 'प्रोफ़ाइल फ़ोटो बदलें', emailLabel: 'ईमेल पता',
    mobileLabel: 'मोबाइल नंबर', dobLabel: 'जन्म तिथि', addressDetails: 'पता विवरण',
    villageCity: 'गाँव/शहर', district: 'ज़िला', state: 'राज्य', pinCode: 'पिन कोड',
    securityPass: 'सुरक्षा और पासवर्ड', sendResetEmail: 'रीसेट ईमेल भेजें', deleteAccount: 'खाता हटाएं',
    cancel: 'रद्द करें', saveChanges: 'परिवर्तन सहेजें', deleteAccountQuestion: 'खाता हटाएं?',
    deleteAccountWarning: 'क्या आप वाकई अपना खाता हटाना चाहते हैं?', deleteAccountPerm: 'यह आपका खाता स्थायी रूप से हटा देगा।',
    no: 'नहीं', yesDelete: 'हाँ, हटाएं'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    back: 'ਪਿੱਛੇ', rememberMe: 'ਮੈਨੂੰ ਯਾਦ ਰੱਖੋ', forgotPassword: 'ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?',
    createAccount: 'ਖਾਤਾ ਬਣਾਓ', confirmPassword: 'ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
    editProfile: 'ਪ੍ਰੋਫਾਈਲ ਸੰਪਾਦਿਤ ਕਰੋ', changePhoto: 'ਪ੍ਰੋਫਾਈਲ ਫੋਟੋ ਬਦਲੋ', emailLabel: 'ਈਮੇਲ ਪਤਾ',
    mobileLabel: 'ਮੋਬਾਈਲ ਨੰਬਰ', dobLabel: 'ਜਨਮ ਮਿਤੀ', addressDetails: 'ਪਤਾ ਵੇਰਵੇ',
    villageCity: 'ਪਿੰਡ/ਸ਼ਹਿਰ', district: 'ਜ਼ਿਲ੍ਹਾ', state: 'ਰਾਜ', pinCode: 'ਪਿੰਨ ਕੋਡ',
    securityPass: 'ਸੁਰੱਖਿਆ ਅਤੇ ਪਾਸਵਰਡ', sendResetEmail: 'ਰੀਸੈਟ ਈਮੇਲ ਭੇਜੋ', deleteAccount: 'ਖਾਤਾ ਮਿਟਾਓ',
    cancel: 'ਰੱਦ ਕਰੋ', saveChanges: 'ਬਦਲਾਅ ਸੁਰੱਖਿਅਤ ਕਰੋ', deleteAccountQuestion: 'ਖਾਤਾ ਮਿਟਾਓ?',
    deleteAccountWarning: 'ਕੀ ਤੁਸੀਂ ਯਕੀਨਨ ਆਪਣਾ ਖਾਤਾ ਮਿਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ?', deleteAccountPerm: 'ਇਹ ਤੁਹਾਡੇ ਖਾਤੇ ਨੂੰ ਪੱਕੇ ਤੌਰ ਤੇ ਮਿਟਾ ਦੇਵੇਗਾ।',
    no: 'ਨਹੀਂ', yesDelete: 'ਹਾਂ, ਮਿਟਾਓ'
  },
  'Bengali (বাংলা)': {
    back: 'ফিরে যান', rememberMe: 'আমাকে মনে রাখবেন', forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
    createAccount: 'অ্যাকাউন্ট তৈরি করুন', confirmPassword: 'পাসওয়ার্ড নিশ্চিত করুন',
    editProfile: 'প্রোফাইল সম্পাদনা করুন', changePhoto: 'প্রোফাইল ছবি পরিবর্তন করুন', emailLabel: 'ইমেইল ঠিকানা',
    mobileLabel: 'মোবাইল নম্বর', dobLabel: 'জন্ম তারিখ', addressDetails: 'ঠিকানার বিবরণ',
    villageCity: 'গ্রাম/শহর', district: 'জেলা', state: 'রাজ্য', pinCode: 'পিন কোড',
    securityPass: 'নিরাপত্তা এবং পাসওয়ার্ড', sendResetEmail: 'রিসেট ইমেল পাঠান', deleteAccount: 'অ্যাকাউন্ট মুছুন',
    cancel: 'বাতিল করুন', saveChanges: 'পরিবর্তনগুলো সংরক্ষণ করুন', deleteAccountQuestion: 'অ্যাকাউন্ট মুছবেন?',
    deleteAccountWarning: 'আপনি কি নিশ্চিত যে আপনি আপনার অ্যাকাউন্ট মুছে ফেলতে চান?', deleteAccountPerm: 'এটি আপনার অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলবে।',
    no: 'না', yesDelete: 'হ্যাঁ, মুছুন'
  },
  'Marathi (मराठी)': {
    back: 'मागे', rememberMe: 'मला लक्षात ठेवा', forgotPassword: 'पासवर्ड विसरलात?',
    createAccount: 'खाते तयार करा', confirmPassword: 'पासवर्डची पुष्टी करा',
    editProfile: 'प्रोफाइल संपादित करा', changePhoto: 'प्रोफाइल फोटो बदला', emailLabel: 'ईमेल पत्ता',
    mobileLabel: 'मोबाईल नंबर', dobLabel: 'जन्मतारीख', addressDetails: 'पत्त्याचा तपशील',
    villageCity: 'गाव/शहर', district: 'जिल्हा', state: 'राज्य', pinCode: 'पिन कोड',
    securityPass: 'सुरक्षा आणि पासवर्ड', sendResetEmail: 'रीसेट ईमेल पाठवा', deleteAccount: 'खाते हटवा',
    cancel: 'रद्द करा', saveChanges: 'बदल जतन करा', deleteAccountQuestion: 'खाते हटवायचे?',
    deleteAccountWarning: 'तुम्हाला खात्री आहे की तुम्ही तुमचे खाते हटवू इच्छिता?', deleteAccountPerm: 'हे तुमचे खाते कायमचे हटवेल.',
    no: 'नाही', yesDelete: 'होय, हटवा'
  },
  'Tamil (தமிழ்)': {
    back: 'பின்செல்', rememberMe: 'நினைவில் கொள்க', forgotPassword: 'கடவுச்சொல்லை மறந்துவிட்டீர்களா?',
    createAccount: 'கணக்கை உருவாக்கு', confirmPassword: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    editProfile: 'சுயவிவரத்தைத் திருத்து', changePhoto: 'சுயவிவரப் புகைப்படத்தை மாற்று', emailLabel: 'மின்னஞ்சல் முகவரி',
    mobileLabel: 'கைபேசி எண்', dobLabel: 'பிறந்த தேதி', addressDetails: 'முகவரி விவரங்கள்',
    villageCity: 'கிராமம்/நகரம்', district: 'மாவட்டம்', state: 'மாநிலம்', pinCode: 'பின்கோடு',
    securityPass: 'பாதுகாப்பு & கடவுச்சொல்', sendResetEmail: 'கடவுச்சொல் மீட்டமைப்பு மின்னஞ்சல்', deleteAccount: 'கணக்கை நீக்கு',
    cancel: 'ரத்து செய்', saveChanges: 'மாற்றங்களைச் சேமி', deleteAccountQuestion: 'கணக்கை நீக்கவா?',
    deleteAccountWarning: 'நிச்சயமாக உங்கள் கணக்கை நீக்க விரும்புகிறீர்களா?', deleteAccountPerm: 'இது உங்கள் கணக்கை நிரந்தரமாக நீக்கும்.',
    no: 'இல்லை', yesDelete: 'ஆம், நீக்கு'
  },
  'Telugu (తెలుగు)': {
    back: 'వెనుకకు', rememberMe: 'నన్ను గుర్తుంచుకో', forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
    createAccount: 'ఖాతాను సృష్టించండి', confirmPassword: 'పాస్‌వర్డ్‌ను నిర్ధారించండి',
    editProfile: 'ప్రొఫైల్‌ను సవరించండి', changePhoto: 'ప్రొఫైల్ ఫోటోను మార్చండి', emailLabel: 'ఈమెయిల్ చిరునామా',
    mobileLabel: 'మొబైల్ నంబర్', dobLabel: 'పుట్టిన తేదీ', addressDetails: 'చిరునామా వివరాలు',
    villageCity: 'గ్రామం/నగరం', district: 'జిల్లా', state: 'రాష్ట్రం', pinCode: 'పిన్ కోడ్',
    securityPass: 'భద్రత మరియు పాస్‌వర్డ్', sendResetEmail: 'రీసెట్ ఇమెయిల్ పంపండి', deleteAccount: 'ఖాతాను తొలగించండి',
    cancel: 'రద్దు చేయి', saveChanges: 'మార్పులను సేవ్ చేయి', deleteAccountQuestion: 'ఖాతాను తొలగించాలా?',
    deleteAccountWarning: 'మీరు మీ ఖాతాను ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?', deleteAccountPerm: 'ఇది మీ ఖాతాను శాశ్వతంగా తొలగిస్తుంది.',
    no: 'కాదు', yesDelete: 'అవును, తొలగించు'
  },
  'Gujarati (ગુજરાતી)': {
    back: 'પાછા', rememberMe: 'મને યાદ રાખો', forgotPassword: 'પાસવર્ડ ભૂલી ગયા છો?',
    createAccount: 'એકાઉન્ટ બનાવો', confirmPassword: 'પાસવર્ડની પુષ્ટિ કરો',
    editProfile: 'પ્રોફાઇલ સંપાદિત કરો', changePhoto: 'પ્રોફાઇલ ફોટો બદલો', emailLabel: 'ઇમેઇલ સરનામું',
    mobileLabel: 'મોબાઇલ નંબર', dobLabel: 'જન્મ તારીખ', addressDetails: 'સરનામાની વિગતો',
    villageCity: 'ગામ/શહેર', district: 'જિલ્લો', state: 'રાજ્ય', pinCode: 'પિન કોડ',
    securityPass: 'સુરક્ષા અને પાસવર્ડ', sendResetEmail: 'રીસેટ ઇમેઇલ મોકલો', deleteAccount: 'એકાઉન્ટ કાઢી નાખો',
    cancel: 'રદ કરો', saveChanges: 'ફેરફારો સાચવો', deleteAccountQuestion: 'એકાઉન્ટ કાઢી નાખવું છે?',
    deleteAccountWarning: 'શું તમે ખરેખર તમારું એકાઉન્ટ કાઢી નાખવા માંગો છો?', deleteAccountPerm: 'આ તમારું એકાઉન્ટ કાયમી ધોરણે કાઢી નાખશે.',
    no: 'ના', yesDelete: 'હા, કાઢી નાખો'
  },
  'Marwadi': {
    back: 'पाछै', rememberMe: 'म्हनै याद राखो', forgotPassword: 'पासवर्ड भूलग्या के?',
    createAccount: 'खातो बणाओ', confirmPassword: 'पासवर्ड पको करो',
    editProfile: 'प्रोफाइल सही करो', changePhoto: 'प्रोफाइल फोटो बदलो', emailLabel: 'ईमेल',
    mobileLabel: 'मोबाइल नंबर', dobLabel: 'जन्म दिन', addressDetails: 'पतो',
    villageCity: 'गांव/शहर', district: 'जिलो', state: 'राज', pinCode: 'पिन कोड',
    securityPass: 'सुरक्षा और पासवर्ड', sendResetEmail: 'रिसेट ईमेल भेजो', deleteAccount: 'खातो हटाओ',
    cancel: 'रद्द करो', saveChanges: 'बदलाव सेव करो', deleteAccountQuestion: 'खातो हटावां?',
    deleteAccountWarning: 'कांई थे साची में खातो हटावणो चाहो हो?', deleteAccountPerm: 'ओ थारो खातो हमेशा वास्ते हटा देवेला।',
    no: 'ना', yesDelete: 'हां, हटाओ'
  }
};

for (const [lang, keys] of Object.entries(additionalKeys)) {
  const langHeader = "'" + lang + "': {";
  let replacement = langHeader + "\n";
  for (const [k, v] of Object.entries(keys)) {
    replacement += "    " + k + ": '" + v + "',\n";
  }
  
  if (fileContent.includes(langHeader)) {
    fileContent = fileContent.replace(langHeader, replacement);
  } else {
    console.error("Missing header for", lang);
  }
}

fs.writeFileSync('./src/lib/translations.ts', fileContent);
console.log('Translations successfully updated rapidly!');
