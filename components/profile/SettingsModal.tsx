import React from 'react';
import { X, BellOff, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ToggleSwitch from '../ui/ToggleSwitch';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { isQuietMode, toggleQuietMode } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white/80 dark:bg-slate-800/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50 w-full max-w-md p-6 text-gray-900 dark:text-slate-100 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-100 transition-colors">
            <X className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center">Settings</h2>

        <div className="space-y-6">
            {/* Quiet Mode Setting */}
            <div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-gray-800 dark:text-slate-200">
                        <BellOff className="w-5 h-5" />
                        <span className="font-medium">Quiet Mode</span>
                    </div>
                    <ToggleSwitch isOn={isQuietMode} handleToggle={toggleQuietMode} />
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">
                    When enabled, you won't receive any push notifications.
                </p>
            </div>

            <hr className="border-gray-200/50 dark:border-slate-700/50" />

            {/* Dark Mode Setting */}
            <div>
                 <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-gray-800 dark:text-slate-200">
                        <Moon className="w-5 h-5" />
                        <span className="font-medium">Dark Mode</span>
                    </div>
                    <ToggleSwitch isOn={theme === 'dark'} handleToggle={toggleTheme} />
                </div>
                <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">
                    Reduce eye strain and save battery with a darker interface.
                </p>
            </div>
        </div>
        
        <div className="mt-8 text-center">
            <button
                onClick={onClose}
                className="px-8 py-2 bg-gradient-to-r from-brand-purple to-brand-pink text-white rounded-lg hover:opacity-90 transition-opacity font-semibold shadow-lg"
            >
                Done
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
