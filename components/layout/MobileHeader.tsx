import React, { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface MobileHeaderProps {
  title: string;
  onBack: () => void;
  children?: ReactNode;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({ title, onBack, children }) => {
  return (
    <header className="md:hidden flex items-center p-4 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 w-full">
      <button onClick={onBack} className="p-2 -ml-2 mr-2 text-gray-900 dark:text-slate-100">
        <ArrowLeft size={24} />
      </button>
      {children}
      <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 ml-4 truncate">{title}</h2>
    </header>
  );
};

export default MobileHeader;