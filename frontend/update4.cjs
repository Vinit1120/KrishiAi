const fs = require('fs');
let fileContent = fs.readFileSync('./src/lib/translations.ts', 'utf8');

const keys2 = {
  'English': {
    loginTxt: 'Login', signUpTxt: 'Sign Up', passwordWord: 'Password', emailAddress: 'Email Address', continueGoogle: 'Continue with Google', orText: 'Or'
  },
  'Hindi (हिन्दी)': {
    loginTxt: 'लॉग इन', signUpTxt: 'साइन अप', passwordWord: 'पासवर्ड', emailAddress: 'ईमेल पता', continueGoogle: 'Google के साथ जारी रखें', orText: 'या'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    loginTxt: 'ਲਾਗਿਨ', signUpTxt: 'ਸਾਈਨ ਅੱਪ', passwordWord: 'ਪਾਸਵਰਡ', emailAddress: 'ਈਮੇਲ ਪਤਾ', continueGoogle: 'Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ', orText: 'ਜਾਂ'
  },
  'Bengali (বাংলা)': {
    loginTxt: 'লগইন', signUpTxt: 'সাইন আপ', passwordWord: 'পাসওয়ার্ড', emailAddress: 'ইমেইল ঠিকানা', continueGoogle: 'Google এর সাথে চালিয়ে যান', orText: 'অথবা'
  },
  'Marathi (मराठी)': {
    loginTxt: 'लॉगिन', signUpTxt: 'साइन अप', passwordWord: 'पासवर्ड', emailAddress: 'ईमेल पत्ता', continueGoogle: 'Google सह सुरू ठेवा', orText: 'किंवा'
  },
  'Tamil (தமிழ்)': {
    loginTxt: 'உள்நுழைய', signUpTxt: 'பதிவு செய்', passwordWord: 'கடவுச்சொல்', emailAddress: 'மின்னஞ்சல் முகவரி', continueGoogle: 'Google உடன் தொடரவும்', orText: 'அல்லது'
  },
  'Telugu (తెలుగు)': {
    loginTxt: 'లాగిన్', signUpTxt: 'సైన్ అప్', passwordWord: 'పాస్‌వర్డ్', emailAddress: 'ఈమెయిల్ చిరునామా', continueGoogle: 'Google తో కొనసాగించండి', orText: 'లేదా'
  },
  'Gujarati (ગુજરાતી)': {
    loginTxt: 'લૉગિન', signUpTxt: 'સાઇન અપ', passwordWord: 'પાસવર્ડ', emailAddress: 'ઇમેઇલ સરનામું', continueGoogle: 'Google સાથે ચાલુ રાખો', orText: 'અથવા'
  },
  'Marwadi': {
    loginTxt: 'लॉगिन', signUpTxt: 'साइन अप', passwordWord: 'पासवर्ड', emailAddress: 'ईमेल पतो', continueGoogle: 'Google सूं जारी राखो', orText: 'या'
  }
};

for (const [lang, keys] of Object.entries(keys2)) {
  const langHeader = "'" + lang + "': {";
  let replacement = langHeader + "\n";
  for (const [k, v] of Object.entries(keys)) {
    replacement += "    " + k + ": '" + v + "',\n";
  }
  if (fileContent.includes(langHeader)) {
    fileContent = fileContent.replace(langHeader, replacement);
  }
}

fs.writeFileSync('./src/lib/translations.ts', fileContent);
console.log('Update 4 done');
