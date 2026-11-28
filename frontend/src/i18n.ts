import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: { translation: { "title": "AgriPilot Dashboard", "submit": "Submit" } },
  te: { translation: { "title": "అగ్రిపైలట్", "submit": "సబ్మిట్" } },
  hi: { translation: { "title": "एग्रीपायलट", "submit": "जमा करें" } },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
