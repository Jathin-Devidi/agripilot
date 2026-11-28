import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitch: React.FC = () => {
  const { i18n } = useTranslation();
  const change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
  };
  return (
    <select
      onChange={change}
      className="px-3 py-1.5 text-xs font-medium bg-white/80 text-[#0c2918] border border-[#16a34a]/25 rounded-full outline-none focus:border-[#16a34a] backdrop-blur-md cursor-pointer"
    >
      <option value="en">English</option>
      <option value="te">తెలుగు</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
};

export default LanguageSwitch;
