const fs = require('fs');

const en = {
  loginSuccess: 'Login Successfully!',
  resetPasswordSuccess: 'Reset Password Request Successfully Send on your registered email address',
  userNotExist: 'User not exist First Sign Up or Continue With Google.',
  accountDeletedSuccess: 'Account Deleted Successfully',
  emptyFieldsError: 'Please enter both email/username and password.',
  accountCreatedSuccess: 'Account created successfully!',
  authNotEnabled: 'This sign-in method is not enabled.',
  emailAlreadyInUse: 'This email is already registered. Please log in.',
  invalidCredential: 'Invalid email/username or password.',
  tooManyRequests: 'Too many attempts. Please try again later.',
  userNotFound: 'Account not found. Please sign up.',
  emptyEmailReset: 'Please enter your registered email address to reset password.',
  resetEmailFailed: 'Failed to send reset email.',
  profileUpdateFailed: 'Failed to update profile.',
  usernameTaken: 'Username already exists. Please choose another.',
  profileUpdated: 'Profile updated successfully!',
  usernameSpaces: 'Username cannot contain spaces.',
  usernameLength: 'Username must be between 4 and 20 characters.',
  usernameInvalid: 'Username can only contain letters, numbers, and underscores.'
};

const hi = {
  loginSuccess: 'सफलतापूर्वक लॉग इन किया गया!',
  resetPasswordSuccess: 'पासवर्ड रीसेट अनुरोध आपके पंजीकृत ईमेल पते पर सफलतापूर्वक भेज दिया गया है',
  userNotExist: 'उपयोगकर्ता मौजूद नहीं है, पहले साइन अप करें या Google के साथ जारी रखें।',
  accountDeletedSuccess: 'खाता सफलतापूर्वक हटा दिया गया',
  emptyFieldsError: 'कृपया ईमेल/उपयोगकर्ता नाम और पासवर्ड दोनों दर्ज करें।',
  accountCreatedSuccess: 'खाता सफलतापूर्वक बनाया गया!',
  authNotEnabled: 'यह साइन-इन विधि सक्षम नहीं है।',
  emailAlreadyInUse: 'यह ईमेल पहले से पंजीकृत है। कृपया लॉग इन करें।',
  invalidCredential: 'अमान्य ईमेल/उपयोगकर्ता नाम या पासवर्ड।',
  tooManyRequests: 'बहुत सारे प्रयास। कृपया बाद में पुनः प्रयास करें।',
  userNotFound: 'खाता नहीं मिला। कृपया साइन अप करें।',
  emptyEmailReset: 'कृपया पासवर्ड रीसेट करने के लिए अपना पंजीकृत ईमेल पता दर्ज करें।',
  resetEmailFailed: 'रीसेट ईमेल भेजने में विफल।',
  profileUpdateFailed: 'प्रोफाइल अपडेट करने में विफल।',
  usernameTaken: 'उपयोगकर्ता नाम पहले से मौजूद है। कृपया दूसरा चुनें।',
  profileUpdated: 'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई!',
  usernameSpaces: 'उपयोगकर्ता नाम में रिक्त स्थान नहीं हो सकता।',
  usernameLength: 'उपयोगकर्ता नाम 4 से 20 वर्णों के बीच होना चाहिए।',
  usernameInvalid: 'उपयोगकर्ता नाम में केवल अक्षर, संख्या और अंडरस्कोर हो सकते हैं।'
};

const bn = {
  loginSuccess: 'সফলভাবে লগইন হয়েছে!',
  resetPasswordSuccess: 'পাসওয়ার্ড রিসেট অনুরোধ সফলভাবে আপনার নিবন্ধিত ইমেল ঠিকানায় পাঠানো হয়েছে',
  userNotExist: 'ব্যবহারকারী নেই প্রথমে সাইন আপ করুন বা Google এর সাথে চালিয়ে যান।',
  accountDeletedSuccess: 'অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে',
  emptyFieldsError: 'অনুগ্রহ করে ইমেল/ইউজারনেম এবং পাসওয়ার্ড উভয়ই লিখুন।',
  accountCreatedSuccess: 'অ্যাকাউন্ট সফলভাবে তৈরি করা হয়েছে!',
  authNotEnabled: 'এই সাইন-ইন পদ্ধতি সক্ষম করা নেই।',
  emailAlreadyInUse: 'এই ইমেলটি ইতিমধ্যে নিবন্ধিত। লগ ইন করুন।',
  invalidCredential: 'অবৈধ ইমেইল/ইউজারনেম বা পাসওয়ার্ড।',
  tooManyRequests: 'অতিরিক্ত চেষ্টা। অনুগ্রত করে পরে আবার চেষ্টা করুন।',
  userNotFound: 'অ্যাকাউন্ট পাওয়া যায়নি। সাইন আপ করুন।',
  emptyEmailReset: 'পাসওয়ার্ড রিসেট করতে আপনার ইমেল ঠিকানা প্রদান করুন।',
  resetEmailFailed: 'রিসেট ইমেল পাঠাতে ব্যর্থ হয়েছে।',
  profileUpdateFailed: 'প্রোফাইল আপডেট করতে ব্যর্থ হয়েছে।',
  usernameTaken: 'ইউজারনেম আগে থেকেই আছে। অন্য একটি চয়ন করুন।',
  profileUpdated: 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে!',
  usernameSpaces: 'ইউজারনেমের মধ্যে শূন্যস্থান থাকতে পারে না।',
  usernameLength: 'ইউজারনেম 4 থেকে 20 অক্ষরের মধ্যে হতে হবে।',
  usernameInvalid: 'ইউজারনেম শুধুমাত্র অক্ষর, সংখ্যা এবং আন্ডারস্কোর থাকতে পারে।'
};

const pa = {
  loginSuccess: 'ਸਫਲਤਾਪੂਰਵਕ ਲਾਗਇਨ ਕੀਤਾ ਗਿਆ!',
  resetPasswordSuccess: 'ਪਾਸਵਰਡ ਰੀਸੈਟ ਬੇਨਤੀ ਤੁਹਾਡੇ ਰਜਿਸਟਰਡ ਈਮੇਲ ਪਤੇ \'ਤੇ ਸਫਲਤਾਪੂਰਵਕ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ',
  userNotExist: 'ਉਪਭੋਗਤਾ ਮੌਜੂਦ ਨਹੀਂ ਹੈ ਪਹਿਲਾਂ ਸਾਈਨ ਅੱਪ ਕਰੋ ਜਾਂ Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ।',
  accountDeletedSuccess: 'ਖਾਤਾ ਸਫਲਤਾਪੂਰਵਕ ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ',
  emptyFieldsError: 'ਕਿਰਪਾ ਕਰਕੇ ਈਮੇਲ/ਉਪਭੋਗਤਾ ਨਾਮ ਅਤੇ ਪਾਸਵਰਡ ਦੋਵੇਂ ਦਾਖਲ ਕਰੋ।',
  accountCreatedSuccess: 'ਖਾਤਾ ਸਫਲਤਾਪੂਰਵਕ ਬਣਾਇਆ ਗਿਆ!',
  authNotEnabled: 'ਇਹ ਸਾਈਨ-ਇਨ ਵਿਧੀ ਸਮਰਥਿਤ ਨਹੀਂ ਹੈ।',
  emailAlreadyInUse: 'ਇਹ ਈਮੇਲ ਪਹਿਲਾਂ ਹੀ ਰਜਿਸਟਰਡ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਲਾਗਇਨ ਕਰੋ।',
  invalidCredential: 'ਅਵੈਧ ਈਮੇਲ/ਉਪਭੋਗਤਾ ਨਾਮ ਜਾਂ ਪਾਸਵਰਡ।',
  tooManyRequests: 'ਬਹੁਤ ਸਾਰੀਆਂ ਕੋਸ਼ਿਸ਼ਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  userNotFound: 'ਖਾਤਾ ਨਹੀਂ ਮਿਲਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਈਨ ਅੱਪ ਕਰੋ।',
  emptyEmailReset: 'ਕਿਰਪਾ ਕਰਕੇ ਪਾਸਵਰਡ ਰੀਸੈਟ ਕਰਨ ਲਈ ਆਪਣਾ ਰਜਿਸਟਰਡ ਈਮੇਲ ਪਤਾ ਦਾਖਲ ਕਰੋ।',
  resetEmailFailed: 'ਰੀਸੈਟ ਈਮੇਲ ਭੇਜਣ ਵਿੱਚ ਅਸਫਲ।',
  profileUpdateFailed: 'ਪ੍ਰੋਫਾਈਲ ਅੱਪਡੇਟ ਕਰਨ ਵਿੱਚ ਅਸਫਲ।',
  usernameTaken: 'ਉਪਭੋਗਤਾ ਨਾਮ ਪਹਿਲਾਂ ਹੀ ਮੌਜੂਦ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਕੋਈ ਹੋਰ ਚੁਣੋ।',
  profileUpdated: 'ਪ੍ਰੋਫਾਈਲ ਸਫਲਤਾਪੂਰਵਕ ਅੱਪਡੇਟ ਕੀਤਾ ਗਿਆ!',
  usernameSpaces: 'ਉਪਭੋਗਤਾ ਨਾਮ ਵਿੱਚ ਖਾਲੀ ਥਾਂ ਨਹੀਂ ਹੋ ਸਕਦੀ।',
  usernameLength: 'ਉਪਭੋਗਤਾ ਨਾਮ 4 ਤੋਂ 20 ਅੱਖਰਾਂ ਦੇ ਵਿਚਕਾਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
  usernameInvalid: 'ਉਪਭੋਗਤਾ ਨਾਮ ਵਿੱਚ ਸਿਰਫ਼ ਅੱਖਰ, ਨੰਬਰ ਅਤੇ ਅੰਡਰਸਕੋਰ ਹੋ ਸਕਦੇ ਹਨ।'
};

const mr = {
  loginSuccess: 'लॉगिन यशस्वी!',
  resetPasswordSuccess: 'तुमच्या नोंदणीकृत ईमेल पत्त्यावर पासवर्ड रीसेट विनंती यशस्वीरित्या पाठवली आहे',
  userNotExist: 'वापरकर्ता अस्तित्वात नाही प्रथम साइन अप करा किंवा Google सह सुरू ठेवा.',
  accountDeletedSuccess: 'खाते यशस्वीरित्या हटवले',
  emptyFieldsError: 'कृपया ईमेल/वापरकर्तानाव आणि पासवर्ड दोन्ही प्रविष्ट करा.',
  accountCreatedSuccess: 'खाते यशस्वीरित्या तयार केले!',
  authNotEnabled: 'ही साईन-इन पद्धत सक्षम नाही.',
  emailAlreadyInUse: 'हा ईमेल आधीपासून नोंदणीकृत आहे. कृपया लॉग इन करा.',
  invalidCredential: 'अवैध ईमेल/वापरकर्तानाव किंवा पासवर्ड.',
  tooManyRequests: 'खूप जास्त प्रयत्न. कृपया नंतर पुन्हा प्रयत्न करा.',
  userNotFound: 'खाते आढळले नाही. कृपया साइन अप करा.',
  emptyEmailReset: 'कृपया पासवर्ड रीसेट करण्यासाठी तुमचा नोंदणीकृत ईमेल पत्ता प्रविष्ट करा.',
  resetEmailFailed: 'रीसेट ईमेल पाठविण्यात अयशस्वी.',
  profileUpdateFailed: 'प्रोफाइल अपडेट करण्यात अयशस्वी.',
  usernameTaken: 'वापरकर्तानाव आधीपासून अस्तित्वात आहे. कृपया दुसरे निवडा.',
  profileUpdated: 'प्रोफाइल यशस्वीरित्या अपडेट केले!',
  usernameSpaces: 'वापरकर्ता नावात स्पेस असू शकत नाही.',
  usernameLength: 'वापरकर्तानाव 4 आणि 20 वर्णांच्या दरम्यान असावे.',
  usernameInvalid: 'वापरकर्तानावामध्ये फक्त अक्षरे, संख्या आणि अंडरस्कोर असू शकतात.'
};

const ta = {
  loginSuccess: 'வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்!',
  resetPasswordSuccess: 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கை உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சலுக்கு வெற்றிகரமாக அனுப்பப்பட்டது',
  userNotExist: 'பயனர் இல்லை முதலில் பதிவு செய்யுங்கள் அல்லது Google உடன் தொடரவும்.',
  accountDeletedSuccess: 'கணக்கு வெற்றிகரமாக நீக்கப்பட்டது',
  emptyFieldsError: 'மின்னஞ்சல்/பயனர்பெயர் மற்றும் கடவுச்சொல் இரண்டையும் உள்ளிடவும்.',
  accountCreatedSuccess: 'கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது!',
  authNotEnabled: 'இந்த உள்நுழைவு முறை இயக்கப்படவில்லை.',
  emailAlreadyInUse: 'இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழையவும்.',
  invalidCredential: 'தவறான மின்னஞ்சல்/பயனர்பெயர் அல்லது கடவுச்சொல்.',
  tooManyRequests: 'அதிக முயற்சிகள். பின்னர் முயற்சிக்கவும்.',
  userNotFound: 'கணக்கு காணப்படவில்லை. பதிவு செய்யவும்.',
  emptyEmailReset: 'கடவுச்சொல்லை மீட்டமைக்க உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
  resetEmailFailed: 'மீட்டமைப்பு மின்னஞ்சலை அனுப்ப முடியவில்லை.',
  profileUpdateFailed: 'சுயவிவரத்தை புதுப்பிக்க முடியவில்லை.',
  usernameTaken: 'பயனர்பெயர் ஏற்கனவே உள்ளது. வேறு ஒன்றைத் தேர்ந்தெடுக்கவும்.',
  profileUpdated: 'சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!',
  usernameSpaces: 'பயனர்பெயரில் இடைவெளிகள் இருக்க முடியாது.',
  usernameLength: 'பயனர்பெயர் 4 முதல் 20 எழுத்துக்களுக்குள் இருக்க வேண்டும்.',
  usernameInvalid: 'பயனர்பெயரில் எழுத்துக்கள், எண்கள் மற்றும் அண்டர்ஸ்கோர்கள் மட்டுமே இருக்க முடியும்.'
};

const te = {
  loginSuccess: 'విజయవంతంగా లాగిన్ అయ్యారు!',
  resetPasswordSuccess: 'పాస్‌వర్డ్ రీసెట్ అభ్యర్థన మీ రిజిస్టర్డ్ ఇమెయిల్ చిరునామాకు విజయవంతంగా పంపబడింది',
  userNotExist: 'వినియోగదారు ఉనికిలో లేరు ముందుగా సైన్ అప్ చేయండి లేదా Google తో కొనసాగించండి.',
  accountDeletedSuccess: 'ఖాతా విజయవంతంగా తొలగించబడింది',
  emptyFieldsError: 'దయచేసి ఇమెయిల్/వినియోగదారు పేరు మరియు పాస్‌వర్డ్ రెండింటినీ నమోదు చేయండి.',
  accountCreatedSuccess: 'ఖాతా విజయవంతంగా సృష్టించబడింది!',
  authNotEnabled: 'ఈ సైన్-ఇన్ పద్ధతి ప్రారంభించబడలేదు.',
  emailAlreadyInUse: 'ఈ ఇమెయిల్ ఇప్పటికే నమోదు చేయబడింది. దయచేసి లాగిన్ చేయండి.',
  invalidCredential: 'చెల్లని ఇమెయిల్/వినియోగదారు పేరు లేదా పాస్‌వర్డ్.',
  tooManyRequests: 'చాలా ప్రయత్నాలు. దయచేసి తర్వాత మళ్ళీ ప్రయత్నించండి.',
  userNotFound: 'ఖాతా కనుగొనబడలేదు. దయచేసి సైన్ అప్ చేయండి.',
  emptyEmailReset: 'పాస్‌వర్డ్ రీసెట్ చేయడానికి దయచేసి మీ రిజిస్టర్డ్ ఇమెయిల్ చిరునామాను ఇన్‌పుట్ చేయండి.',
  resetEmailFailed: 'రీసెట్ ఇమెయిల్ పంపడం విఫలమైంది.',
  profileUpdateFailed: 'ప్రొఫైల్ నవీకరించడం విఫలమైంది.',
  usernameTaken: 'వినియోగదారు పేరు ఇప్పటికే ఉంది. దయచేసి మరొకదాన్ని ఎంచుకోండి.',
  profileUpdated: 'ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది!',
  usernameSpaces: 'యూజర్‌నేమ్‌లో ఖాళీలు ఉండకూడదు.',
  usernameLength: 'యూజర్‌నేమ్ 4 నుండి 20 అక్షరాల మధ్య ఉండాలి.',
  usernameInvalid: 'యూజర్‌నేమ్‌లో అక్షరాలు, సంఖ్యలు మరియు అండర్‌స్కోర్‌లు మాత్రమే ఉండాలి.'
};

const gu = {
  loginSuccess: 'સફળતાપૂર્વક લોગ ઇન કર્યું!',
  resetPasswordSuccess: 'પાસવર્ડ રીસેટ વિનંતી તમારા નોંધાયેલ ઇમેઇલ સરનામાં પર સફળતાપૂર્વક મોકલવામાં આવી છે',
  userNotExist: 'વપરાશકર્તા અસ્તિત્વમાં નથી પહેલા સાઇન અપ કરો અથવા Google સાથે ચાલુ રાખો.',
  accountDeletedSuccess: 'એકાઉન્ટ સફળતાપૂર્વક કાઢી નાખવામાં આવ્યું',
  emptyFieldsError: 'કૃપા કરીને ઇમેઇલ/વપરાશકર્તાનામ અને પાસવર્ડ બંને દાખલ કરો.',
  accountCreatedSuccess: 'એકાઉન્ટ સફળતાપૂર્વક બનાવવામાં આવ્યું!',
  authNotEnabled: 'આ સાઇન-ઇન પદ્ધતિ સક્ષમ નથી.',
  emailAlreadyInUse: 'આ ઇમેઇલ પહેલેથી જ નોંધણી થયેલ છે. કૃપા કરીને લોગ ઇન કરો.',
  invalidCredential: 'અમાન્ય ઇમેઇલ/વપરાશકર્તાનામ અથવા પાસવર્ડ.',
  tooManyRequests: 'ખૂબ વધારે પ્રયત્નો. કૃપા કરીને પછી ફરીથી પ્રયાસ કરો.',
  userNotFound: 'એકાઉન્ટ મળ્યું નથી. કૃપા કરીને સાઇન અપ કરો.',
  emptyEmailReset: 'કૃપા કરીને પાસવર્ડ રીસેટ કરવા માટે તમારું નોંધાયેલ ઇમેઇલ સરનામું દાખલ કરો.',
  resetEmailFailed: 'રીસેટ ઇમેઇલ મોકલવામાં નિષ્ફળ.',
  profileUpdateFailed: 'પ્રોફાઇલ અપડેટ કરવામાં નિષ્ફળ.',
  usernameTaken: 'વપરાશકર્તાનામ પહેલેથી જ અસ્તિત્વમાં છે. કૃપા કરીને બીજું પસંદ કરો.',
  profileUpdated: 'પ્રોફાઇલ સફળતાપૂર્વક અપડેટ કરવામાં આવી!',
  usernameSpaces: 'વપરાશકર્તા નામમાં ખાલી જગ્યાઓ હોઈ શકે નહીં.',
  usernameLength: 'વપરાશકર્તાનામ 4 અને 20 અક્ષરોની વચ્ચે હોવું જોઈએ.',
  usernameInvalid: 'વપરાશકર્તાનામમાં માત્ર અક્ષરો, સંખ્યાઓ અને અન્ડરસ્કોર હોઈ શકે છે.'
};

const mw = {
  loginSuccess: 'बडिया तरिका सूं लॉगिन वे ग्यो!',
  resetPasswordSuccess: 'थारे रजिस्टर ईमेल मते पासवर्ड रीसेट री अरजी भेज दी गई है',
  userNotExist: 'म्हाने ईयो कोई नाम नी मिल्यो। पेली साइन अप करो या Google सूं अगे वधो.',
  accountDeletedSuccess: 'खातो सफलता सूं हटा दियो भायलो',
  emptyFieldsError: 'म्हरबानी कर न ईमेल/यूजरनेम अण पासवर्ड दोई डालो.',
  accountCreatedSuccess: 'खातो सफलता सूं बण गयो!',
  authNotEnabled: 'ओ साइन-इन तरिको चालू कोनी है.',
  emailAlreadyInUse: 'ओ ईमेल पेली सूं रजिस्टर है. लॉगिन करो.',
  invalidCredential: 'गलत ईमेल/यूजरनेम अण पासवर्ड.',
  tooManyRequests: 'घणो ट्राई कर लीदो. पछे पाछो ट्राई करो.',
  userNotFound: 'खातो नी मिल्यो. म्हरबानी कर साइन अप करो.',
  emptyEmailReset: 'पासवर्ड रीसेट करण रे वास्ते थारो रजिस्टर ईमेल डालो.',
  resetEmailFailed: 'रीसेट ईमेल भेजबा मते फेल वे ग्यो.',
  profileUpdateFailed: 'प्रोफाइल नवीनीकरण नी वियो.',
  usernameTaken: 'यूजरनेम पेली सूं है. दुजो लेलो.',
  profileUpdated: 'प्रोफाइल बढ़िया अपडेट वे ग्यो है!',
  usernameSpaces: 'यूजरनेम मते जगह नी राणी छाईये.',
  usernameLength: 'यूजरनेम 4 सूं 20 अक्षरा रे बीचे होणो छाईये.',
  usernameInvalid: 'यूजरनेम मते खाली अक्षर, अंक अण अंडरस्कोर हो सके है.'
};


let content = fs.readFileSync('./src/lib/translations.ts', 'utf8');

const dictionaries = {
  'English': en,
  'Hindi (हिन्दी)': hi,
  'Bengali (বাংলা)': bn,
  'Marathi (मराठी)': mr,
  'Tamil (தமிழ்)': ta,
  'Telugu (తెలుగు)': te,
  'Gujarati (ગુજરાતી)': gu,
  'Punjabi (ਪੰਜਾਬੀ)': pa,
  'Marwadi': mw
};

for (const [lang, dict] of Object.entries(dictionaries)) {
  const marker = "'" + lang + "': {";
  if (content.includes(marker)) {
    let newStr = marker + '\n';
    for (const [k, v] of Object.entries(dict)) {
      newStr += `    ${k}: '${v.replace(/'/g, "\\'")}',\n`;
    }
    content = content.replace(marker, newStr);
  }
}

fs.writeFileSync('./src/lib/translations.ts', content, 'utf8');
console.log('Update dictionaries done!');
