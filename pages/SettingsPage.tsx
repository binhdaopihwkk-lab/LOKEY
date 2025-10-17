import React from 'react';
import { ChevronRight, User, Lock, Bell, Moon, Shield, HelpCircle, FileText, LogOut, Building2, Globe } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import ToggleSwitch from '../components/ui/ToggleSwitch';
import { Link, useNavigate } from 'react-router-dom';
import { useLocalization } from '../context/LocalizationContext';

const SettingsPage: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    const { user, isQuietMode, toggleQuietMode, logout } = useAuth();
    const { t } = useLocalization();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const SettingRow: React.FC<{ icon: React.ElementType, title: string, description: string, action?: 'toggle' | 'navigate', onAction?: () => void, toggleState?: boolean }> = ({ icon: Icon, title, description, action, onAction, toggleState }) => (
        <div className="flex items-center justify-between p-3 md:p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors duration-200">
            <div className="flex items-center space-x-4">
                <div className="p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                    <Icon className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                </div>
                <div>
                    <h4 className="font-semibold text-gray-900 dark:text-slate-100">{title}</h4>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{description}</p>
                </div>
            </div>
            {action === 'navigate' && <ChevronRight className="w-5 h-5 text-gray-400 dark:text-slate-500" />}
            {action === 'toggle' && typeof toggleState !== 'undefined' && onAction && (
                <ToggleSwitch isOn={toggleState} handleToggle={onAction} />
            )}
        </div>
    );

    const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl md:rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-2 sm:p-4">
            <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-slate-100 mb-1 md:mb-2 px-2 pt-1 md:px-4 md:pt-2">{title}</h3>
            {children}
        </div>
    );
    
    return (
        <div className="max-w-3xl mx-auto space-y-6 md:space-y-8">
            <h1 className="text-2xl md:text-3xl font-bold text-center md:text-left text-gray-900 dark:text-slate-100">{t('settings.title')}</h1>
            
            <Section title={t('settings.section.account')}>
                <Link to="/profile">
                    <SettingRow icon={User} title={t('settings.account.editProfile')} description={t('settings.account.editProfileDesc')} action="navigate" />
                </Link>
                <SettingRow icon={Lock} title={t('settings.account.changePassword')} description={t('settings.account.changePasswordDesc')} action="navigate" />
            </Section>

            <Section title={t('settings.section.accountType')}>
                {user?.isBusiness ? (
                     <div className="p-3 md:p-4">
                        <p className="text-sm text-gray-600 dark:text-slate-300">{t('settings.accountType.isBusiness')}</p>
                     </div>
                ) : user?.isBusinessPending ? (
                    <div className="p-3 md:p-4">
                        <p className="text-sm text-gray-600 dark:text-slate-300">{t('settings.accountType.isPending')}</p>
                    </div>
                ) : (
                    <Link to="/upgrade-business" className="w-full text-left">
                        <SettingRow icon={Building2} title={t('settings.accountType.switchToBusiness')} description={t('settings.accountType.switchToBusinessDesc')} action="navigate" />
                    </Link>
                )}
            </Section>

            <Section title={t('settings.section.appearance')}>
                 <SettingRow 
                    icon={Moon} 
                    title={t('settings.appearance.darkMode')} 
                    description={t('settings.appearance.darkModeDesc')} 
                    action="toggle" 
                    toggleState={theme === 'dark'}
                    onAction={toggleTheme}
                />
                <SettingRow 
                    icon={Bell} 
                    title={t('settings.appearance.quietMode')} 
                    description={t('settings.appearance.quietModeDesc')}
                    action="toggle"
                    toggleState={isQuietMode}
                    onAction={toggleQuietMode}
                />
            </Section>

            <Section title={t('settings.section.privacy')}>
                <SettingRow icon={Shield} title={t('settings.privacy.blocked')} description={t('settings.privacy.blockedDesc')} action="navigate" />
                <SettingRow icon={Lock} title={t('settings.privacy.twoFactor')} description={t('settings.privacy.twoFactorDesc')} action="navigate" />
            </Section>
            
            <Section title={t('settings.section.about')}>
                <SettingRow icon={HelpCircle} title={t('settings.about.help')} description={t('settings.about.helpDesc')} action="navigate" />
                <SettingRow icon={FileText} title={t('settings.about.terms')} description={t('settings.about.termsDesc')} action="navigate" />
            </Section>

            <div className="pt-4">
                 <button 
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-semibold rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors duration-200"
                >
                    <LogOut className="w-5 h-5" />
                    <span>{t('settings.logout')}</span>
                </button>
            </div>
        </div>
    );
};

export default SettingsPage;
