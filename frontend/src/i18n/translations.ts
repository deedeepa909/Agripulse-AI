export type LanguageCode = 'en' | 'kn' | 'hi';

export interface TranslationDict {
  brandName: string;
  brandTagline: string;
  syntheticBadge: string;
  navHome: string;
  navPrediction: string;
  navMarkets: string;
  navIntelligence: string;
  navTools: string;
  heroTitle: string;
  heroSubtitle: string;
  openMarkets: string;
  manageDatasets: string;
  totalDatasets: string;
  totalRecords: string;
  totalCommodities: string;
  totalMarkets: string;
  weatherTitle: string;
  weatherComingSoon: string;
  weatherDesc: string;
  languageTitle: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  en: {
    brandName: 'AgriPulse AI',
    brandTagline: 'Mandi Intelligence',
    syntheticBadge: 'SYNTHETIC TEST DATA',
    navHome: 'Home',
    navPrediction: 'Prediction',
    navMarkets: 'Markets',
    navIntelligence: 'Intelligence',
    navTools: 'Profile & Tools',
    heroTitle: 'Real-Time Agricultural Market Intelligence.',
    heroSubtitle:
      'Upload mandi CSV datasets, analyze historical prices and arrivals with Pandas & NumPy, evaluate chronological forecasts, and run supply-demand & net-revenue simulations.',
    openMarkets: 'Explore Markets',
    manageDatasets: 'Upload CSV & Tools',
    totalDatasets: 'Total Datasets',
    totalRecords: 'Total Records',
    totalCommodities: 'Commodities',
    totalMarkets: 'Markets',
    weatherTitle: 'Field & Mandi Weather',
    weatherComingSoon: 'Coming Soon — Live Weather API Not Connected',
    weatherDesc:
      'Weather data is not fabricated. Connect a meteorological endpoint to display live temperature, rainfall, and humidity.',
    languageTitle: 'Interface Language',
  },
  kn: {
    brandName: 'AgriPulse AI',
    brandTagline: 'ಮಂಡಿ ಮಾರುಕಟ್ಟೆ ಬುದ್ಧಿಮತ್ತೆ',
    syntheticBadge: 'ಸಿಂಥೆಟಿಕ್ ಪರೀಕ್ಷಾ ಡೇಟಾ',
    navHome: 'ಮುಖಪುಟ',
    navPrediction: 'ಮುನ್ಸೂಚನೆ',
    navMarkets: 'ಮಾರುಕಟ್ಟೆಗಳು',
    navIntelligence: 'ವಿಶ್ಲೇಷಣೆ',
    navTools: 'ಪ್ರೊಫೈಲ್ & ಪರಿಕರಗಳು',
    heroTitle: 'ನೈಜ-ಸಮಯದ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಬುದ್ಧಿಮತ್ತೆ.',
    heroSubtitle:
      'ಮಂಡಿ CSV ಡೇಟಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಬೆಲೆ ಮತ್ತು ಆವಕವನ್ನು ವಿಶ್ಲೇಷಿಸಿ, ಮುನ್ಸೂಚನೆ ಮತ್ತು ನಿವ್ವಳ ಆದಾಯವನ್ನು ಲೆಕ್ಕಹಾಕಿ.',
    openMarkets: 'ಮಾರುಕಟ್ಟೆ ನೋಡಿ',
    manageDatasets: 'CSV ಅಪ್‌ಲೋಡ್ & ಪರಿಕರಗಳು',
    totalDatasets: 'ಒಟ್ಟು ಡೇಟಾಸೆಟ್‌ಗಳು',
    totalRecords: 'ಒಟ್ಟು ದಾಖಲೆಗಳು',
    totalCommodities: 'ಬೆಳೆಗಳು',
    totalMarkets: 'ಮಂಡಿಗಳು',
    weatherTitle: 'ಹವಾಮಾನ ಮಾಹಿತಿ',
    weatherComingSoon: 'ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ — ಹವಾಮಾನ API ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ',
    weatherDesc:
      'ನಕಲಿ ಹವಾಮಾನ ಡೇಟಾವನ್ನು ತೋರಿಸಲಾಗುವುದಿಲ್ಲ. ನೈಜ ಹವಾಮಾನ ಸೇವೆಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    languageTitle: 'ಭಾಷೆಯ ಆಯ್ಕೆ',
  },
  hi: {
    brandName: 'AgriPulse AI',
    brandTagline: 'मंडी बाजार बुद्धिमत्ता',
    syntheticBadge: 'सिंथेटिक परीक्षण डेटा',
    navHome: 'होम',
    navPrediction: 'पूर्वानुमान',
    navMarkets: 'मंडियां',
    navIntelligence: 'इंटेलिजेंस',
    navTools: 'प्रोफ़ाइल व टूल्स',
    heroTitle: 'रियल-टाइम कृषि बाजार बुद्धिमत्ता।',
    heroSubtitle:
      'मंडी CSV डेटासेट अपलोड करें, ऐतिहासिक कीमतों और आवक का विश्लेषण करें, और सप्लाई-डिमांड व शुद्ध लाभ सिमुलेशन चलाएं।',
    openMarkets: 'मंडियां देखें',
    manageDatasets: 'CSV अपलोड व टूल्स',
    totalDatasets: 'कुल डेटासेट',
    totalRecords: 'कुल रिकॉर्ड',
    totalCommodities: 'फसलें',
    totalMarkets: 'मंडियां',
    weatherTitle: 'मौसम की जानकारी',
    weatherComingSoon: 'जल्द आ रहा है — लाइव मौसम API जुड़ा नहीं है',
    weatherDesc:
      'नकली मौसम डेटा नहीं दिखाया जाता है। लाइव जानकारी के लिए मौसम API जोड़ें।',
    languageTitle: 'इंटरफ़ेस भाषा',
  },
};
