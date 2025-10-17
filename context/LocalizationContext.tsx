import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import Spinner from '../components/ui/Spinner';

type Locale = 'vi';

interface LocalizationContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

// Helper to get nested keys like 'sidebar.home'
const getNestedTranslation = (obj: Record<string, any>, key: string): string | undefined => {
  return key.split('.').reduce((o, i) => (o ? o[i] : undefined), obj);
};

export const LocalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const locale: Locale = 'vi';
  
  const [translations, setTranslations] = useState<Record<string, any> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const viResponse = await fetch('/locales/vi.json');
        const viData = await viResponse.json();
        setTranslations(viData);
      } catch (error) {
        console.error("Failed to fetch Vietnamese translations:", error);
        setTranslations({}); // Fallback to empty object
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranslations();
  }, []);

  const setLocale = (newLocale: Locale) => {
    // This function does nothing now, as the locale is fixed.
  };
  
  const t = (key: string, values?: Record<string, string | number>): string => {
    if (!translations) {
      return key; // Fallback during loading
    }

    let text = getNestedTranslation(translations, key);
    
    if (!text) {
        console.warn(`Translation key "${key}" not found for locale "vi"`);
        return key;
    }

    if (values) {
        Object.keys(values).forEach(valueKey => {
            const regex = new RegExp(`{${valueKey}}`, 'g');
            text = text!.replace(regex, String(values[valueKey]));
        });
    }

    return text || key;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-900">
        <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink mb-6 animate-logo-breathe">
            LOKEY
        </h1>
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <LocalizationContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocalizationContext.Provider>
  );
};

export const useLocalization = (): LocalizationContextType => {
  const context = useContext(LocalizationContext);
  if (context === undefined) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};
