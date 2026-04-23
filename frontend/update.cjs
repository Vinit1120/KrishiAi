const fs = require('fs');

let fileContent = fs.readFileSync('./src/lib/translations.ts', 'utf8');

const t = {
  'English': {
    howItWorksTitle: "How It Works",
    howItWorksDesc: "Experience our intelligent workflow that transforms crop care with cutting-edge AI technology.",
    hiwStep1Title: "Upload Crop Image",
    hiwStep1Desc: "Take a photo of your crop using your mobile phone in the field.",
    hiwStep2Title: "AI Analysis",
    hiwStep2Desc: "Our AI analyzes the crop image to detect diseases or issues.",
    hiwStep3Title: "Get Smart Recommendations",
    hiwStep3Desc: "Receive instant treatment and fertilizer suggestions."
  },
  'Hindi (हिन्दी)': {
    howItWorksTitle: "यह कैसे काम करता है",
    howItWorksDesc: "अत्याधुनिक एआई तकनीक के साथ फसल देखभाल को बदलने वाले काम का अनुभव करें।",
    hiwStep1Title: "फसल की छवि अपलोड करें",
    hiwStep1Desc: "खेत में अपने मोबाइल फोन का उपयोग करके अपनी फसल की एक तस्वीर लें।",
    hiwStep2Title: "एआई विश्लेषण",
    hiwStep2Desc: "हमारा एआई बीमारियों या समस्याओं का पता लगाने के लिए फसल की छवि का विश्लेषण करता है।",
    hiwStep3Title: "कुशल सिफारिशें प्राप्त करें",
    hiwStep3Desc: "त्वरित उपचार और उर्वरक सुझाव प्राप्त करें।"
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    howItWorksTitle: "ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
    howItWorksDesc: "ਆਧੁਨਿਕ ਏਆਈ ਤਕਨੀਕ ਨਾਲ ਫਸਲ ਦੀ ਦੇਖਭਾਲ ਬਦਲਣ ਵਾਲੇ ਸਾਡੇ ਵਰਕਫਲੋ ਦਾ ਅਨੁਭਵ ਕਰੋ।",
    hiwStep1Title: "ਫਸਲ ਦੀ ਤਸਵੀਰ ਅਪਲੋਡ ਕਰੋ",
    hiwStep1Desc: "ਖੇਤ ਵਿੱਚ ਮੋਬਾਈਲ ਰਾਹੀਂ ਆਪਣੀ ਫਸਲ ਦੀ ਫੋਟੋ ਲਓ।",
    hiwStep2Title: "ਏਆਈ ਵਿਸ਼ਲੇਸ਼ਣ",
    hiwStep2Desc: "ਸਾਡਾ ਏਆਈ ਬਿਮਾਰੀ ਜਾਂ ਸਮੱਸਿਆ ਲੱਭਣ ਲਈ ਤਸਵੀਰ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰਦਾ ਹੈ।",
    hiwStep3Title: "ਸਮਾਰਟ ਸਲਾਹ ਪ੍ਰਾਪਤ ਕਰੋ",
    hiwStep3Desc: "ਤੁਰੰਤ ਇਲਾਜ ਅਤੇ ਖਾਦ ਲਈ ਸੁਝਾਅ ਪ੍ਰਾਪਤ ਕਰੋ।"
  },
  'Bengali (বাংলা)': {
    howItWorksTitle: "এটি কীভাবে কাজ করে",
    howItWorksDesc: "আমাদের বুদ্ধিমান ওয়ার্কফ্লো অভিজ্ঞতা নিন যা এআই প্রযুক্তির মাধ্যমে ফসলের যত্ন সহজ করে।",
    hiwStep1Title: "ফসলের ছবি আপলোড করুন",
    hiwStep1Desc: "আপনার মোবাইল ফোন দিয়ে ফসলের একটি ছবি তুলুন।",
    hiwStep2Title: "এআই বিশ্লেষণ",
    hiwStep2Desc: "আমাদের এআই ফসলের ছবিতে রোগ বা সমস্যা সনাক্ত করতে বিশ্লেষণ করে।",
    hiwStep3Title: "স্মার্ট সুপারিশ পান",
    hiwStep3Desc: "তাত্ক্ষণিক চিকিৎসা এবং সারের পরামর্শ নিন।"
  },
  'Marathi (मराठी)': {
    howItWorksTitle: "हे कसे कार्य करते",
    howItWorksDesc: "आधुनिक एआय तंत्रज्ञानाने पिकांची काळजी घेण्याचा अनुभव घ्या।",
    hiwStep1Title: "पिकाचा फोटो अपलोड करा",
    hiwStep1Desc: "शेतात मोबाईल फोनने तुमच्या पिकाचा फोटो काढा।",
    hiwStep2Title: "एआय विश्लेषण",
    hiwStep2Desc: "रोग किंवा समस्या शोधण्यासाठी आमचे एआय पिकाच्या फोटोचे विश्लेषण करते।",
    hiwStep3Title: "स्मार्ट शिफारसी मिळवा",
    hiwStep3Desc: "झटपट उपचार आणि खताच्या सूचना मिळवा।"
  },
  'Tamil (தமிழ்)': {
    howItWorksTitle: "இது எப்படி செயல்படுகிறது",
    howItWorksDesc: "நவீன AI தொழில்நுட்பத்துடன் பயிர் பாதுகாப்பை எளிதாக்கும் அனுபவம்.",
    hiwStep1Title: "பயிர் படத்தைப் பதிவேற்றுக",
    hiwStep1Desc: "உங்கள் மொபைல் மூலம் வயலில் பயிரை புகைப்படம் எடுக்கவும்.",
    hiwStep2Title: "ஏஐ பகுப்பாய்வு",
    hiwStep2Desc: "நோய் அல்லது பிரச்சனைகளை கண்டறிய AI படத்தை பகுப்பாய்வு செய்கிறது.",
    hiwStep3Title: "ஸ்மார்ட் பரிந்துரை",
    hiwStep3Desc: "உடனடி சிகிச்சை மற்றும் உரம் வழிகாட்டுதல்களைப் பெறுங்கள்."
  },
  'Telugu (తెలుగు)': {
    howItWorksTitle: "ఇది ఎలా పనిచేస్తుంది",
    howItWorksDesc: "కృత్రిమ మేధస్సుతో పంట సంరక్షణను సులభతరం చేసే మా వర్క్‌ఫ్లో అనుభవించండి.",
    hiwStep1Title: "పంట చిత్రాన్ని అప్‌లోడ్ చేయండి",
    hiwStep1Desc: "పొలంలో మీ మొబైల్ తో పంట ఫోటో తీయండి.",
    hiwStep2Title: "ఏఐ విశ్లేషణ",
    hiwStep2Desc: "వ్యాధి లేదా సమస్యలను గుర్తించడానికి ఏఐ విశ్లేషిస్తుంది.",
    hiwStep3Title: "స్మార్ట్ సిఫార్సులు",
    hiwStep3Desc: "తక్షణ చికిత్స మరియు ఎరువుల సలహాలను పొందండి."
  },
  'Gujarati (ગુજરાતી)': {
    howItWorksTitle: "તે કેવી રીતે કાર્ય કરે છે",
    howItWorksDesc: "અદ્યતન એઆઈ ટેકનોલોજી સાથે પાકની સંભાળને સરળ બનાવો.",
    hiwStep1Title: "પાકની છબી અપલોડ કરો",
    hiwStep1Desc: "તમારા મોબાઈલ ફોન દ્વારા પાકનો ફોટો લો.",
    hiwStep2Title: "એઆઈ વિશ્લેષણ",
    hiwStep2Desc: "રોગ અથવા સમસ્યાઓ શોધવા માટે એઆઈ ઈમેજનું વિશ્લેષણ કરે છે.",
    hiwStep3Title: "સ્માર્ટ ભલામણો",
    hiwStep3Desc: "ત્વરિત સારવાર અને ખાતરના સૂચનો મેળવો."
  },
  'Marwadi': {
    howItWorksTitle: "ओ कियां काम करै",
    howItWorksDesc: "एआई री नई तकनीक सूं फसल री देखभाल करै रो नयो तरीको अनुभव करो।",
    hiwStep1Title: "फसल रो फोटो अपलोड करो",
    hiwStep1Desc: "खेत में मोबाइल सूं फसल रो फोटो खींचो।",
    hiwStep2Title: "एआई जांच",
    hiwStep2Desc: "म्हारो एआई बीमारी या समस्या खोजन वास्ते फोटो री जांच करै।",
    hiwStep3Title: "समझदार सलाह पावो",
    hiwStep3Desc: "तुरंत इलाज और खात वास्ते सलाह पावो।"
  }
};

for (const [lang, keys] of Object.entries(t)) {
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
console.log('Translations successfully patched!');
