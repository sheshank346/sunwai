// reminder.js: writes a polite reminder using only facts from the ledger.

const TEMPLATES = {
  'en-IN': {
    gentle: 'Namaste {name}-ji, a gentle reminder that {balance} rupees has been pending at my shop for {days} days. Please clear it when you can. Thank you.',
    firm: 'Namaste {name}-ji, your payment of {balance} rupees has been pending for {days} days. Please clear it this week. Thank you.',
  },
  'hi-IN': {
    gentle: 'नमस्ते {name} जी, याद दिलाना चाहता हूँ कि मेरी दुकान पर आपके {balance} रुपये {days} दिनों से बाकी हैं। कृपया जब हो सके चुका दीजिए। धन्यवाद।',
    firm: 'नमस्ते {name} जी, आपके {balance} रुपये {days} दिनों से बाकी हैं। कृपया इस हफ़्ते चुका दीजिए। धन्यवाद।',
  },
  'kn-IN': {
    gentle: 'ನಮಸ್ಕಾರ {name} ಅವರೇ, ನನ್ನ ಅಂಗಡಿಯಲ್ಲಿ ನಿಮ್ಮ {balance} ರೂಪಾಯಿ {days} ದಿನಗಳಿಂದ ಬಾಕಿ ಇದೆ ಎಂದು ನೆನಪಿಸುತ್ತಿದ್ದೇನೆ. ಸಾಧ್ಯವಾದಾಗ ಕೊಡಿ. ಧನ್ಯವಾದಗಳು.',
    firm: 'ನಮಸ್ಕಾರ {name} ಅವರೇ, ನಿಮ್ಮ {balance} ರೂಪಾಯಿ {days} ದಿನಗಳಿಂದ ಬಾಕಿ ಇದೆ. ದಯವಿಟ್ಟು ಈ ವಾರದೊಳಗೆ ಕೊಡಿ. ಧನ್ಯವಾದಗಳು.',
  },
  'mr-IN': {
    gentle: 'नमस्कार {name}, माझ्या दुकानात तुमचे {balance} रुपये {days} दिवसांपासून बाकी आहेत, याची आठवण करून देतो. शक्य होईल तेव्हा द्या. धन्यवाद.',
    firm: 'नमस्कार {name}, तुमचे {balance} रुपये {days} दिवसांपासून बाकी आहेत. कृपया या आठवड्यात द्या. धन्यवाद.',
  },
  'ta-IN': {
    gentle: 'வணக்கம் {name}, என் கடையில் உங்கள் {balance} ரூபாய் {days} நாட்களாக நிலுவையில் உள்ளது என்பதை நினைவூட்டுகிறேன். முடிந்தபோது செலுத்துங்கள். நன்றி.',
    firm: 'வணக்கம் {name}, உங்கள் {balance} ரூபாய் {days} நாட்களாக நிலுவையில் உள்ளது. தயவுசெய்து இந்த வாரத்திற்குள் செலுத்துங்கள். நன்றி.',
  },
  'bn-IN': {
    gentle: 'নমস্কার {name}, আমার দোকানে আপনার {balance} টাকা {days} দিন ধরে বাকি আছে, সেটা মনে করিয়ে দিচ্ছি। সুবিধামতো মিটিয়ে দেবেন। ধন্যবাদ।',
    firm: 'নমস্কার {name}, আপনার {balance} টাকা {days} দিন ধরে বাকি আছে। অনুগ্রহ করে এই সপ্তাহের মধ্যে মিটিয়ে দিন। ধন্যবাদ।',
  },
}

export function draftReminder(name, balance, days, tone, lang = 'en-IN') {
  const set = TEMPLATES[lang] || TEMPLATES['en-IN']
  return set[tone === 'firm' ? 'firm' : 'gentle']
    .replace('{name}', name)
    .replace('{balance}', balance)
    .replace('{days}', days)
}
export function whatsappLink(phone, message) {
  return 'https://wa.me/91' + phone + '?text=' + encodeURIComponent(message)
}