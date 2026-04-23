const fs = require('fs');

const updates = {
  'English': {
    userNotExist: 'User does not exist. First Sign Up or Login with Continue with Google.',
    userNotFound: 'User does not exist. First Sign Up or Login with Continue with Google.',
    resetPasswordSuccess: 'Reset Password request successfully sent to your registered email address.',
    loginSuccess: 'Login Successfully!'
  },
  'Hindi (हिन्दी)': {
    userNotExist: 'उपयोगकर्ता मौजूद नहीं है। पहले साइन अप करें या Google के साथ लॉग इन करें।',
    userNotFound: 'उपयोगकर्ता मौजूद नहीं है। पहले साइन अप करें या Google के साथ लॉग इन करें।',
    resetPasswordSuccess: 'पासवर्ड रीसेट अनुरोध आपके पंजीकृत ईमेल पते पर सफलतापूर्वक भेज दिया गया है।',
    loginSuccess: 'सफलतापूर्वक लॉग इन किया गया!'
  },
  'Bengali (বাংলা)': {
    userNotExist: 'ব্যবহারকারীর অস্তিত্ব নেই। প্রথমে সাইন আপ করুন বা Google এর সাথে লগইন করুন।',
    userNotFound: 'ব্যবহারকারীর অস্তিত্ব নেই। প্রথমে সাইন আপ করুন বা Google এর সাথে লগইন করুন।',
    resetPasswordSuccess: 'পাসওয়ার্ড রিসেট অনুরোধ সফলভাবে আপনার নিবন্ধিত ইমেল ঠিকানায় পাঠানো হয়েছে।',
    loginSuccess: 'সফলভাবে লগইন হয়েছে!'
  },
  'Marathi (मराठी)': {
    userNotExist: 'वापरकर्ता अस्तित्वात नाही. प्रथम साइन अप करा किंवा Google सह लॉगिन करा.',
    userNotFound: 'वापरकर्ता अस्तित्वात नाही. प्रथम साइन अप करा किंवा Google सह लॉगिन करा.',
    resetPasswordSuccess: 'तुमच्या नोंदणीकृत ईमेल पत्त्यावर पासवर्ड रीसेट विनंती यशस्वीरित्या पाठवली आहे.',
    loginSuccess: 'लॉगिन यशस्वी!'
  },
  'Tamil (தமிழ்)': {
    userNotExist: 'பயனர் இல்லை. முதலில் பதிவு செய்யுங்கள் அல்லது Google உடன் உள்நுழையவும்.',
    userNotFound: 'பயனர் இல்லை. முதலில் பதிவு செய்யுங்கள் அல்லது Google உடன் உள்நுழையவும்.',
    resetPasswordSuccess: 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கை உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சலுக்கு வெற்றிகரமாக அனுப்பப்பட்டது.',
    loginSuccess: 'வெற்றிகரமாக உள்நுழைந்துள்ளீர்கள்!'
  },
  'Telugu (తెలుగు)': {
    userNotExist: 'వినియోగదారు ఉనికిలో లేరు. దయచేసి ముందుగా సైన్ అప్ చేయండి లేదా Google తో లాగిన్ అవ్వండి.',
    userNotFound: 'వినియోగదారు ఉనికిలో లేరు. దయచేసి ముందుగా సైన్ అప్ చేయండి లేదా Google తో లాగిన్ అవ్వండి.',
    resetPasswordSuccess: 'పాస్‌వర్డ్ రీసెట్ అభ్యర్థన మీ రిజిస్టర్డ్ ఇమెయిల్ చిరునామాకు విజయవంతంగా పంపబడింది.',
    loginSuccess: 'విజయవంతంగా లాగిన్ అయ్యారు!'
  },
  'Gujarati (ગુજરાતી)': {
    userNotExist: 'વપરાશકર્તા અસ્તિત્વમાં નથી. પ્રથમ સાઇન અપ કરો અથવા Google સાથે લોગિન કરો.',
    userNotFound: 'વપરાશકર્તા અસ્તિત્વમાં નથી. પ્રથમ સાઇન અપ કરો અથવા Google સાથે લોગિન કરો.',
    resetPasswordSuccess: 'પાસવર્ડ રીસેટ વિનંતી તમારા નોંધાયેલ ઇમેઇલ સરનામાં પર સફળતાપૂર્વક મોકલવામાં આવી છે.',
    loginSuccess: 'સફળતાપૂર્વક લોગ ઇન કર્યું!'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    userNotExist: 'ਉਪਭੋਗਤਾ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। ਪਹਿਲਾਂ ਸਾਈਨ ਅੱਪ ਕਰੋ ਜਾਂ Google ਨਾਲ ਲਾਗਇਨ ਕਰੋ।',
    userNotFound: 'ਉਪਭੋਗਤਾ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। ਪਹਿਲਾਂ ਸਾਈਨ ਅੱਪ ਕਰੋ ਜਾਂ Google ਨਾਲ ਲਾਗਇਨ ਕਰੋ।',
    resetPasswordSuccess: 'ਪਾਸਵਰਡ ਰੀਸੈਟ ਬੇਨਤੀ ਤੁਹਾਡੇ ਰਜਿਸਟਰਡ ਈਮੇਲ ਪਤੇ \'ਤੇ ਸਫਲਤਾਪੂਰਵਕ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ।',
    loginSuccess: 'ਸਫਲਤਾਪੂਰਵਕ ਲਾਗਇਨ ਕੀਤਾ ਗਿਆ!'
  },
  'Marwadi': {
    userNotExist: 'म्हाने ईयो कोई नाम नी मिल्यो। पेली साइन अप करो या Google सूं लॉगिन उबो.',
    userNotFound: 'म्हाने ईयो कोई नाम नी मिल्यो। पेली साइन अप करो या Google सूं लॉगिन उबो.',
    resetPasswordSuccess: 'थारे रजिस्टर ईमेल मते पासवर्ड रीसेट री अरजी सफलतापूर्वक भेज दी गई है।',
    loginSuccess: 'बढ़िया तरिका सूं लॉगिन वे ग्यो!'
  }
};

let content = fs.readFileSync('./src/lib/translations.ts', 'utf8');

for (const [lang, changes] of Object.entries(updates)) {
  const marker = "'" + lang + "': {";
  const startIdx = content.indexOf(marker);
  if (startIdx !== -1) {
    let endIdx = content.indexOf('},', startIdx);
    if (endIdx === -1) endIdx = content.indexOf('}', startIdx);
    
    let block = content.substring(startIdx, endIdx);
    for (const [k, v] of Object.entries(changes)) {
      const regex = new RegExp(`${k}:\\s*['"].*?['"],`, 'g');
      if (regex.test(block)) {
        block = block.replace(regex, `${k}: '${v.replace(/'/g, "\\'")}',`);
      } else {
        // If the key doesn't exist yet but it should.
      }
    }
    content = content.substring(0, startIdx) + block + content.substring(endIdx);
  }
}

fs.writeFileSync('./src/lib/translations.ts', content, 'utf8');
console.log('Update dictionaries done!');
