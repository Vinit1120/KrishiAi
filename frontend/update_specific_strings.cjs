const fs = require('fs');

const updates = {
  'English': {
    invalidCredential: 'Invalid username or password.',
    forgotPassUserNotExist: 'User does not exist. Please Sign Up first.',
    resetPasswordSuccess: 'Reset Password Request Successfully sent to your registered email address.'
  },
  'Hindi (हिन्दी)': {
    invalidCredential: 'अमान्य उपयोगकर्ता नाम या पासवर्ड।',
    forgotPassUserNotExist: 'उपयोगकर्ता मौजूद नहीं है। कृपया पहले साइन अप करें।',
    resetPasswordSuccess: 'पासवर्ड रीसेट अनुरोध आपके पंजीकृत ईमेल पते पर सफलतापूर्वक भेज दिया गया है।'
  },
  'Bengali (বাংলা)': {
    invalidCredential: 'অবৈধ ইউজারনেম বা পাসওয়ার্ড।',
    forgotPassUserNotExist: 'ব্যবহারকারীর অস্তিত্ব নেই। অনুগ্রহ করে প্রথমে সাইন আপ করুন।',
    resetPasswordSuccess: 'পাসওয়ার্ড রিসেট অনুরোধ সফলভাবে আপনার নিবন্ধিত ইমেল ঠিকানায় পাঠানো হয়েছে।'
  },
  'Marathi (मराठी)': {
    invalidCredential: 'अवैध वापरकर्तानाव किंवा पासवर्ड.',
    forgotPassUserNotExist: 'वापरकर्ता अस्तित्वात नाही. कृपया प्रथम साइन अप करा.',
    resetPasswordSuccess: 'तुमच्या नोंदणीकृत ईमेल पत्त्यावर पासवर्ड रीसेट विनंती यशस्वीरित्या पाठवली आहे.'
  },
  'Tamil (தமிழ்)': {
    invalidCredential: 'தவறான பயனர்பெயர் அல்லது கடவுச்சொல்.',
    forgotPassUserNotExist: 'பயனர் இல்லை. முதலில் பதிவு செய்யவும்.',
    resetPasswordSuccess: 'கடவுச்சொல் மீட்டமைப்பு கோரிக்கை உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சலுக்கு வெற்றிகரமாக அனுப்பப்பட்டது.'
  },
  'Telugu (తెలుగు)': {
    invalidCredential: 'చెల్లని వినియోగదారు పేరు లేదా పాస్‌వర్డ్.',
    forgotPassUserNotExist: 'వినియోగదారు ఉనికిలో లేరు. దయచేసి సైన్ అప్ చేయండి.',
    resetPasswordSuccess: 'పాస్‌వర్డ్ రీసెట్ అభ్యర్థన మీ రిజిస్టర్డ్ ఇమెయిల్ చిరునామాకు విజయవంతంగా పంపబడింది.'
  },
  'Gujarati (ગુજરાતી)': {
    invalidCredential: 'અમાન્ય વપરાશકર્તાનામ અથવા પાસવર્ડ.',
    forgotPassUserNotExist: 'વપરાશકર્તા અસ્તિત્વમાં નથી. કૃપા કરીને પ્રથમ સાઇન અપ કરો.',
    resetPasswordSuccess: 'પાસવર્ડ રીસેટ વિનંતી તમારા નોંધાયેલ ઇમેઇલ સરનામાં પર સફળતાપૂર્વક મોકલવામાં આવી છે.'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    invalidCredential: 'ਅਵੈਧ ਉਪਭੋਗਤਾ ਨਾਮ ਜਾਂ ਪਾਸਵਰਡ।',
    forgotPassUserNotExist: 'ਉਪਭੋਗਤਾ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਸਾਈਨ ਅੱਪ ਕਰੋ।',
    resetPasswordSuccess: 'ਪਾਸਵਰਡ ਰੀਸੈਟ ਬੇਨਤੀ ਤੁਹਾਡੇ ਰਜਿਸਟਰਡ ਈਮੇਲ ਪਤੇ \'ਤੇ ਸਫਲਤਾਪੂਰਵਕ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ।'
  },
  'Marwadi': {
    invalidCredential: 'अमान्य यूजरनेम या पासवर्ड।',
    forgotPassUserNotExist: 'म्हाने ईयो कोई नाम नी मिल्यो। म्हरबानी कर पेली साइन अप करो।',
    resetPasswordSuccess: 'थारे रजिस्टर ईमेल मते पासवर्ड रीसेट री अरजी सफलतापूर्वक भेज दी गई है।'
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
    
    // Inject forgotPassUserNotExist if it's missing
    if (!block.includes('forgotPassUserNotExist:')) {
       block += `    forgotPassUserNotExist: '${changes.forgotPassUserNotExist.replace(/'/g, "\\'")}',\n`;
    }
    
    for (const [k, v] of Object.entries(changes)) {
      const regex = new RegExp(`${k}:\\s*['"].*?['"],`, 'g');
      if (regex.test(block)) {
        block = block.replace(regex, `${k}: '${v.replace(/'/g, "\\'")}',`);
      }
    }
    content = content.substring(0, startIdx) + block + content.substring(endIdx);
  }
}

fs.writeFileSync('./src/lib/translations.ts', content, 'utf8');
console.log('Update dictionaries done!');
