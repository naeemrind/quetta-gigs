import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export default function LanguageToggle() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ur' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <Button
      onClick={toggleLanguage}
      variant="outline"
      size="sm"
      className="flex items-center gap-2"
      title={i18n.language === 'en' ? 'اردو میں تبدیل کریں' : 'Switch to English'}
    >
      <Globe size={16} />
      <span className="text-xs font-medium">
        {i18n.language === 'en' ? 'اردو' : 'EN'}
      </span>
    </Button>
  );
}
